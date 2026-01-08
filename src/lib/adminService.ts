import { supabaseAdmin } from './supabase';

export const adminService = {
    async getPendingCompanies() {
        const { data, error } = await supabaseAdmin
            .rpc('get_pending_companies');

        if (error) throw error;
        return data || [];
    },

    async approveCompany(companyId: string, adminEmail: string, notes?: string) {
        const { data, error } = await supabaseAdmin
            .rpc('approve_company', {
                company_id_param: companyId,
                admin_email_param: adminEmail,
                notes_param: notes
            });

        if (error) throw error;
        return data;
    },

    async rejectCompany(companyId: string, adminEmail: string, reason: string) {
        const { data, error } = await supabaseAdmin
            .rpc('reject_company', {
                company_id_param: companyId,
                admin_email_param: adminEmail,
                reason_param: reason
            });

        if (error) throw error;
        return data;
    },

    async isAdmin(email: string) {
        const { data, error } = await supabaseAdmin
            .from('admin_users')
            .select('*')
            .eq('email', email)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return false; // Not found
            throw error;
        }
        return !!data;
    },

    async queueEmail(to: string, subject: string, body: string, templateType: string, metadata?: any) {
        const { data, error } = await supabaseAdmin
            .from('email_notifications')
            .insert([{
                to_email: to,
                subject,
                body,
                template_type: templateType,
                metadata: metadata || {}
            }])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async getCompanyDetails(companyId: string) {
        // Get full company details with recruiter info
        const { data: company, error: companyError } = await supabaseAdmin
            .from('companies')
            .select(`
                *,
                recruiters (*)
            `)
            .eq('id', companyId)
            .single();

        if (companyError) throw companyError;

        // Parse social_links to extract fields
        const socialLinks = company.social_links || {};

        return {
            ...company,
            website: socialLinks.website,
            industry: socialLinks.industry,
            company_size: socialLinks.company_size,
            founded_year: socialLinks.founded_year,
            description: socialLinks.description,
            business_registration_number: socialLinks.business_registration_number,
            tax_id: socialLinks.tax_id,
            headquarters_location: {
                city: socialLinks.headquarters_city,
                country: socialLinks.headquarters_country
            }
        };
    },

    async updateCompanyStatus(companyId: string, status: 'verified' | 'rejected', notes: string, adminUid?: string) {
        const adminEmail = adminUid || 'admin@joblet.ai';

        if (status === 'verified') {
            return await this.approveCompany(companyId, adminEmail, notes);
        } else {
            return await this.rejectCompany(companyId, adminEmail, notes);
        }
    },

    async notifyAdminOfNewCompany(companyId: string, companyName: string, recruiterName: string, recruiterEmail: string) {
        // Get all admin emails
        const { data: admins, error } = await supabaseAdmin
            .from('admin_users')
            .select('email, full_name');

        if (error) throw error;

        // Queue email for each admin
        const emailPromises = (admins || []).map(admin =>
            this.queueEmail(
                admin.email,
                `New Company Registration: ${companyName}`,
                `A new company "${companyName}" has registered and is pending your review.\n\nRecruiter: ${recruiterName}\nEmail: ${recruiterEmail}\n\nPlease review at: https://joblet.ai/admin/company/${companyId}`,
                'company_pending',
                { company_id: companyId, company_name: companyName }
            )
        );

        await Promise.all(emailPromises);
    }
};
