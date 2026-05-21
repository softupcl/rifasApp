-- ============================================
-- MIGRATION 004: Seed Data (Optional - for development)
-- ============================================

-- ============================================
-- SEED: Create admin user
-- ============================================
-- Note: This is a placeholder. In production, you would:
-- 1. Create the user through Supabase Auth dashboard
-- 2. Update their role to 'admin' manually or via admin API

-- Example to promote a user to admin (run after user exists):
-- update profiles set role = 'admin' where email = 'admin@example.com';

-- ============================================
-- SEED: Sample banners for hero carousel
-- ============================================
insert into banners (titulo, subtitulo, imagen_url, orden, activo) values
  ('🎉 Gran Rifa Benefica', 'Ayuda a nuestra comunidad participando', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&h=600&fit=crop', 1, true),
  ('🏆 Rifa del Mes', 'Premios incredbles te esperan', 'https://images.unsplash.com/photo-1511882150382-421056c89033?w=1200&h=600&fit=crop', 2, true),
  ('❤️ Rifa Solidaria', 'Tu participación hace la diferencia', 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=1200&h=600&fit=crop', 3, true);

-- ============================================
-- SEED: Storage buckets
-- ============================================
-- Note: These should be created in Supabase dashboard or via API
-- The storage buckets needed are:
-- - rifas-imagenes (public) - for rifa images
-- - comprobantes (private) - for payment receipts
-- - avatares (public) - for user avatars
-- - documentos (private) - for general documents