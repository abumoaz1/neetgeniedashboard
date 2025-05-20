import { BASE_URL } from './api';

// Utility function to clean JSON strings that might have trailing commas
export const safeParseJson = (jsonString: string) => {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.warn('Initial JSON parsing failed, attempting to clean the JSON string:', error);
    
    // Try to fix common JSON formatting issues
    // 1. Fix trailing commas in arrays and objects
    const cleanedJson = jsonString
      .replace(/,\s*]/g, ']')  // Remove trailing commas in arrays
      .replace(/,\s*}/g, '}')  // Remove trailing commas in objects
      .replace(/,\s*\n\s*[}\]]/g, '\n$&'); // Remove trailing commas before line breaks followed by closing brackets
    
    try {
      return JSON.parse(cleanedJson);
    } catch (secondError) {
      console.error('JSON parsing failed even after cleaning:', secondError);
      throw new Error(`Failed to parse JSON: ${error instanceof Error ? error.message : 'Invalid format'}`);
    }
  }
};

// Types for document processing
export interface GenerateMCQParams {
  file: File;
  task_type: 'extract_mcqs' | 'generate_new_questions';
  save_to_db?: boolean;
  prompt?: string;
  title?: string;
  target_subject?: string;
  target_chapter?: string;
  target_difficulty?: 'Easy' | 'Medium' | 'Hard';
  num_questions?: number;
}

export interface AIGeneratedQuestion {
  question_text: string;
  options: Array<{
    option_number: string;
    text: string;
  }>;
  correct_option_number?: string;
  explanation?: string;
  subject?: string;
  chapter?: string;
  difficulty?: string;
}

export interface ExtractMCQsResponse {
  status: string;
  user_role: string;
  file_type: string;
  filename: string;
  task_type: 'extract_mcqs';
  extracted_mcqs: AIGeneratedQuestion[];
  question_set_id: number;
  extracted_text_sample: string;
}

export interface GenerateQuestionsResponse {
  status: string;
  user_role: string;
  file_type: string;
  filename: string;
  task_type: 'generate_new_questions';
  identified_subject: string;
  identified_chapter: string;
  generation_parameters: {
    subject: string;
    chapter: string;
    difficulty: string;
    count: number;
  };
  generated_questions: AIGeneratedQuestion[];
  question_set_id?: number;
}

export type DocumentProcessorResponse = ExtractMCQsResponse | GenerateQuestionsResponse;

/**
 * Calls the document processor API to process a document and generate questions
 * @param params Parameters for document processing
 * @param onProgress Optional callback for tracking upload progress
 */
export const processDocument = async (
  params: GenerateMCQParams, 
  onProgress?: (progress: number) => void
): Promise<DocumentProcessorResponse> => {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('Authentication required');
  }

  // Create FormData
  const formData = new FormData();
  formData.append('file', params.file);
  formData.append('task_type', params.task_type);
  
  if (params.save_to_db !== undefined) {
    formData.append('save_to_db', params.save_to_db.toString());
  }
  
  if (params.prompt) {
    formData.append('prompt', params.prompt);
  }
  
  if (params.title) {
    formData.append('title', params.title);
  }

  // Add parameters for generate_new_questions task type
  if (params.task_type === 'generate_new_questions') {
    if (params.target_subject) {
      formData.append('target_subject', params.target_subject);
    }
    
    if (params.target_chapter) {
      formData.append('target_chapter', params.target_chapter);
    }
    
    if (params.target_difficulty) {
      formData.append('target_difficulty', params.target_difficulty);
    }
    
    if (params.num_questions) {
      formData.append('num_questions', params.num_questions.toString());
    }
  }
  // Make the API call
  try {
    console.log('Calling document processor with params:', {
      task_type: params.task_type,
      file_name: params.file.name,
      file_size: `${(params.file.size / 1024).toFixed(2)} KB`,
      save_to_db: params.save_to_db,
    });

    // Use XMLHttpRequest for upload progress tracking
    if (onProgress) {
      return new Promise<DocumentProcessorResponse>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = (event.loaded / event.total) * 100;
            onProgress(percentComplete);
          }
        });        xhr.addEventListener('load', async () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const responseData = safeParseJson(xhr.responseText);
              console.log('Document processor response:', responseData);
              resolve(responseData);
            } catch (e) {
              console.error('JSON parsing error in response:', e);
              // Format a more descriptive error message for JSON parsing failures
              const errorMessage = `Failed to parse server response: ${e instanceof Error ? e.message : 'Invalid JSON format'}`;
              reject(new Error(errorMessage));
            }
          } else {
            let errorMessage = `Server error: ${xhr.status}`;
            try {
              const errorData = safeParseJson(xhr.responseText);
              errorMessage = errorData.error || errorMessage;
            } catch (e) {
              // If we can't parse the error response, use the default message
              if (xhr.responseText.includes('JSON') && 
                  (xhr.responseText.includes('parse') || xhr.responseText.includes('trailing comma') || 
                   xhr.responseText.includes('Illegal') || xhr.responseText.includes('syntax'))) {
                errorMessage = `AI service returned improperly formatted data: ${xhr.responseText}`;
              }
            }
            reject(new Error(errorMessage));
          }
        });
        
        xhr.addEventListener('error', () => {
          reject(new Error('Network error occurred while processing the document'));
        });
        
        xhr.addEventListener('abort', () => {
          reject(new Error('Document processing was aborted'));
        });
        
        xhr.open('POST', `${BASE_URL}/document_processor/generate`);
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.send(formData);
      });
    }
      // Use regular fetch if no progress tracking needed
    const response = await fetch(`${BASE_URL}/document_processor/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Do NOT set Content-Type here as it's automatically set by the browser for FormData
      },
      body: formData,
    });    if (!response.ok) {
      // Try to parse the error response
      const responseText = await response.text();
      try {
        const errorData = safeParseJson(responseText);
        console.error('Document processor API error:', errorData);
        throw new Error(errorData.error || `Failed to process document (${response.status})`);
      } catch (parseError) {
        // If we can't parse the error response JSON, check if it's a JSON-related error
        if (responseText.includes('JSON') && 
            (responseText.includes('parse') || responseText.includes('trailing comma') || 
             responseText.includes('Illegal') || responseText.includes('syntax'))) {
          console.error('JSON parsing error in API response:', responseText);
          throw new Error(`The AI service returned improperly formatted data. This is likely a temporary issue.`);
        }
        // Otherwise just throw a generic error
        throw new Error(`Server error: ${response.status}. ${responseText.slice(0, 100)}...`);
      }
    }

    // Parse the successful response
    let responseData;
    try {
      const responseText = await response.text();
      responseData = safeParseJson(responseText);
      console.log('Document processor response:', responseData);
    } catch (error) {
      console.error('Error parsing successful response:', error);
      throw new Error(`Failed to parse the API response: ${error instanceof Error ? error.message : 'Unknown parsing error'}`);
    }
    console.log('Document processor response:', responseData);
    return responseData;
  } catch (error) {
    console.error('Document processor error:', error);
    throw error;
  }
};

// Function to convert API response to a format compatible with our questions form
export const mapAIResponseToQuestionData = (response: DocumentProcessorResponse) => {
  try {
    if (!response || typeof response !== 'object') {
      throw new Error('Invalid response format: response is not an object');
    }
    
    if (!('task_type' in response)) {
      throw new Error('Invalid response format: missing task_type field');
    }
    
    if (response.task_type === 'extract_mcqs') {
      if (!response.extracted_mcqs || !Array.isArray(response.extracted_mcqs)) {
        console.error('Invalid response format, no extracted_mcqs array:', response);
        throw new Error('The API returned an invalid format for extracted questions');
      }
      
      if (response.extracted_mcqs.length === 0) {
        throw new Error('No questions were found in the document. Try a different document or adjust extraction settings.');
      }
      
      return response.extracted_mcqs.map((mcq, index) => {
        // Check required fields
        if (!mcq.question_text) {
          console.warn(`Question at index ${index} is missing question_text:`, mcq);
        }
        
        // Ensure options exist
        const options = Array.isArray(mcq.options) ? [...mcq.options] : [];
        
        // Ensure at least 4 options
        while (options.length < 4) {
          options.push({
            option_number: String(options.length + 1),
            text: `Option ${options.length + 1}`
          });
        }
        
        // Determine correct option - default to the first one if not specified
        const correctOptionNumber = mcq.correct_option_number || '1';
        
        return {
          id: `ai-${Date.now()}-${index}`,
          text: mcq.question_text || `Question ${index + 1}`,
          difficulty: 'Medium', // Default if not provided
          subject: mcq.subject || 'General', // Default if not provided
          options: options.map((opt, optIndex) => ({
            id: opt.option_number || String(optIndex + 1),
            text: opt.text || `Option ${optIndex + 1}`,
            isCorrect: opt.option_number === correctOptionNumber,
          })),
          explanation: mcq.explanation || '',
        };
      });
    } else {
      if (!response.generated_questions || !Array.isArray(response.generated_questions)) {
        console.error('Invalid response format, no generated_questions array:', response);
        throw new Error('The API returned an invalid format for generated questions');
      }
      
      if (response.generated_questions.length === 0) {
        throw new Error('No questions were generated. Try adjusting your settings or providing more specific topic information.');
      }
      
      return response.generated_questions.map((mcq, index) => {
        // Check required fields
        if (!mcq.question_text) {
          console.warn(`Generated question at index ${index} is missing question_text:`, mcq);
        }
        
        // Ensure options exist
        const options = Array.isArray(mcq.options) ? [...mcq.options] : [];
        
        // Ensure at least 4 options
        while (options.length < 4) {
          options.push({
            option_number: String(options.length + 1),
            text: `Option ${options.length + 1}`
          });
        }
        
        // Determine correct option - default to the first one if not specified
        const correctOptionNumber = mcq.correct_option_number || '1';
        
        return {
          id: `ai-${Date.now()}-${index}`,
          text: mcq.question_text || `Question ${index + 1}`,
          difficulty: mcq.difficulty || response.generation_parameters?.difficulty || 'Medium',
          subject: mcq.subject || response.identified_subject || response.generation_parameters?.subject || 'General',
          chapter: mcq.chapter || response.identified_chapter || response.generation_parameters?.chapter || '',
          options: options.map((opt, optIndex) => ({
            id: opt.option_number || String(optIndex + 1),
            text: opt.text || `Option ${optIndex + 1}`,
            isCorrect: opt.option_number === correctOptionNumber,
          })),
          explanation: mcq.explanation || '',
        };
      });
    }
  } catch (error) {
    console.error('Error mapping AI response to question data:', error);
    throw new Error(`Failed to process the AI response format: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};
