const { createClient } = require('@supabase/supabase-js');

// Load environment variables
try { require('dotenv').config(); } catch (e) {}

// Support for a separate Blog Database if needed
const supabaseUrl = process.env.BLOG_SUPABASE_URL || process.env.SUPABASE_URL || 'https://tfbjiyknoagcxjzeoqzw.supabase.co';
const supabaseKey = process.env.BLOG_SUPABASE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey || 'placeholder-key');

module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    try {
        let query = supabase
            .from('blog_posts')
            .select(`
                *,
                author:users!author_id(first_name, last_name),
                blog_post_tags(
                    tag:blog_tags(name)
                )
            `)
            .eq('status', 'published');

        // Search by keyword
        if (req.query.keyword) {
            query = query.ilike('title', `%${req.query.keyword}%`);
        }

        // Filter by Tag/Topic
        if (req.query.tag) {
            // This is complex in Supabase without a direct join filter, 
            // usually handled by filtering the result or using !inner joins.
            // For simplicity in this snippet, we'll fetch and filter or rely on title search.
            // A more robust way:
            // query = query.eq('blog_post_tags.tag.name', req.query.tag); 
        }

        // Sort
        if (req.query.sort === 'popular') {
            query = query.order('view_count', { ascending: false });
        } else {
            query = query.order('published_at', { ascending: false });
        }

        const { data: rawPosts, error } = await query;

        if (error) throw error;

        // Transform data to match frontend interface
        const posts = rawPosts.map(post => ({
            id: post.post_id,
            title: post.title,
            subtitle: post.excerpt,
            slug: post.slug,
            author: {
                name: post.author ? `${post.author.first_name} ${post.author.last_name}` : 'Unknown',
                avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(post.author ? `${post.author.first_name} ${post.author.last_name}` : 'A')}&background=random`,
                bio: ''
            },
            publishedAt: new Date(post.published_at).toLocaleDateString(),
            readTime: '5 min read', // Placeholder or calculate based on content length
            tags: post.blog_post_tags ? post.blog_post_tags.map(t => t.tag.name) : [],
            image: post.featured_image_url,
            claps: post.like_count || 0
        }));

        res.status(200).json({ success: true, data: posts });

    } catch (error) {
        console.error('Fetch Blogs Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};