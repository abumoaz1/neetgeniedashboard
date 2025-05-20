import { api } from '@/lib/api';

// Types for study materials
export interface StudyMaterial {
  id: number;
  title: string;
  description: string;
  material_type: string;
  content_url?: string;
  text_content?: string;
  subject: string;
  chapter: string;
  uploader: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
  created_at: string;
  updated_at: string;
  thumbnail_url?: string;
}

export interface CreateStudyMaterialData {
  title: string;
  description: string;
  material_type: string;
  content_url?: string;
  text_content?: string;
  subject: string;
  chapter: string;
}

export interface UpdateStudyMaterialData {
  title?: string;
  description?: string;
  subject?: string;
  chapter?: string;
}

// Study material service functions
const studyMaterialService = {
  /**
   * Get all study materials with optional filtering
   */
  getAllMaterials: async (filters?: {
    subject?: string;
    material_type?: string;
    uploader_id?: number;
    chapter?: string;
  }): Promise<StudyMaterial[]> => {
    let endpoint = '/study-materials';
    const queryParams = [];
    
    if (filters?.subject) queryParams.push(`subject=${encodeURIComponent(filters.subject)}`);
    if (filters?.material_type) queryParams.push(`material_type=${encodeURIComponent(filters.material_type)}`);
    if (filters?.uploader_id) queryParams.push(`uploader_id=${filters.uploader_id}`);
    if (filters?.chapter) queryParams.push(`chapter=${encodeURIComponent(filters.chapter)}`);
    
    if (queryParams.length > 0) {
      endpoint += `?${queryParams.join('&')}`;
    }
    
    const response = await api.get(endpoint);
    return response.study_materials;
  },

  /**
   * Get study material by ID
   */
  getMaterial: async (materialId: number): Promise<StudyMaterial> => {
    const response = await api.get(`/study-materials/${materialId}`);
    return response.study_material;
  },

  /**
   * Create a new study material
   */
  createMaterial: async (materialData: CreateStudyMaterialData): Promise<StudyMaterial> => {
    const response = await api.post('/study-materials', materialData);
    return response.study_material;
  },

  /**
   * Update a study material
   */
  updateMaterial: async (materialId: number, materialData: UpdateStudyMaterialData): Promise<StudyMaterial> => {
    const response = await api.put(`/study-materials/${materialId}`, materialData);
    return response.study_material;
  },

  /**
   * Delete a study material
   */
  deleteMaterial: async (materialId: number): Promise<void> => {
    await api.delete(`/study-materials/${materialId}`);
  },

  /**
   * Get study material content
   */
  getMaterialContent: async (materialId: number): Promise<any> => {
    const response = await api.get(`/study-materials/${materialId}/content`);
    return response;
  },

  /**
   * Create/Update study material content
   */
  updateMaterialContent: async (materialId: number, content: string | { content_url: string }): Promise<void> => {
    await api.post(`/study-materials/${materialId}/content`, content);
  },

  /**
   * Delete study material content
   */
  deleteMaterialContent: async (materialId: number): Promise<void> => {
    await api.delete(`/study-materials/${materialId}/content`);
  },

  /**
   * Get valid material types
   */
  getMaterialTypes: async (): Promise<string[]> => {
    const response = await api.get('/study-materials/types');
    return response.material_types;
  },

  /**
   * Get subjects with study materials
   */
  getSubjects: async (): Promise<string[]> => {
    const response = await api.get('/study-materials/subjects');
    return response.subjects;
  },

  /**
   * Upload a file for a study material (PDF)
   * Note: This requires a different content type than JSON
   */
  uploadFile: async (materialId: number, file: File): Promise<{ filename: string; material_id: number }> => {
    const formData = new FormData();
    formData.append('file', file);

    // Custom fetch to handle file upload
    const token = localStorage.getItem('token');
    const headers: HeadersInit = {};
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${api.BASE_URL}/study-materials/${materialId}/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to upload file');
    }

    return response.json();
  }
};

export default studyMaterialService;
