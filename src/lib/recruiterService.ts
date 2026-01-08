import { supabase, supabaseAdmin } from './supabase';

export interface RecruiterProfile {
    id: string;
    firebase_uid: string;
    company_id: string | null;
    full_name: string;
    email: string;
    // ... other fields
}

export interface CompanyData {
    name: string;
    website?: string;
    industry: string;
    company_size: string;
    founded_year?: number;
    company_type: string;
    headquarters_location: {
        country: string;
        city: string;
    };
    description: string;
    mission_statement?: string;
    benefits?: string[];
    social_links?: any;
    business_registration_number: string;
    status: 'pending_review';
    // ... other fields
}

export const recruiterService = {
    async getRecruiterByFirebaseUid(firebaseUid: string) {
        const { data, error } = await supabase
            .from('recruiters')
            .select('*')
            .eq('firebase_uid', firebaseUid)
            .single();

        if (error) {
            // If not found, returning null is acceptable so the UI can handle headers
            if (error.code === 'PGRST116') return null;
            throw error;
        }
        return data as RecruiterProfile;
    },

    async getCompanyId(firebaseUid: string) {
        const recruiter = await this.getRecruiterByFirebaseUid(firebaseUid);
        return recruiter?.company_id;
    },

    async createCompany(companyData: any) {
        // Use PostgreSQL function to bypass PostgREST schema cache issues
        const { data, error } = await supabaseAdmin
            .rpc('create_company_direct', {
                company_data: companyData
            });

        if (error) throw error;
        return data;
    },

    async createRecruiterProfile(profileData: any) {
        // Use RPC function to bypass PostgREST cache
        const { data, error } = await supabaseAdmin
            .rpc('get_or_create_recruiter', {
                recruiter_data: profileData
            });
        if (error) throw error;
        return data;
    },

    async updateRecruiterCompany(recruiterId: string, companyId: string) {
        // Use RPC function to update by getting recruiter first
        const recruiter = await this.getRecruiterByFirebaseUid('');
        const { error } = await supabaseAdmin
            .rpc('get_or_create_recruiter', {
                recruiter_data: {
                    firebase_uid: recruiter?.firebase_uid,
                    company_id: companyId
                }
            });
        if (error) throw error;
    },

    async getCompany(companyId: string) {
        // Use RPC function to bypass PostgREST cache
        const { data, error } = await supabaseAdmin
            .rpc('get_company_by_id', {
                company_id_param: companyId
            });
        if (error) throw error;
        return data;
    },

    async createJob(jobData: any) {
        // 1. Get the current user's recruiter profile to ensure ownership
        // We assume the caller passes the correct data, but we could double check here if we had the uid
        // For now, simple insert
        const { data, error } = await supabase
            .from('jobs_v2') // Using the new table
            .insert([jobData])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async getDashboardStats(companyId: string) {
        // Use RPC function to get dashboard statistics
        const { data, error } = await supabaseAdmin
            .rpc('get_dashboard_stats', {
                company_id_param: companyId
            });
        if (error) throw error;
        return data;
    },

    async getRecentApplications(companyId: string, limit: number = 5) {
        // Use RPC function to get recent applications
        const { data, error } = await supabaseAdmin
            .rpc('get_recent_applications', {
                company_id_param: companyId,
                limit_param: limit
            });
        if (error) throw error;
        return data || [];
    }
};
