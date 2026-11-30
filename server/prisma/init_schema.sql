-- =============================================================================
-- منصة الرقية الشرعية أونلاين — Database Schema Initialization (PostgreSQL)
-- Dollar-Quoted Strings ($$...$$) used to guarantee safe Arabic encoding in all clients
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── 1. ENUMERATIONS ─────────────────────────────────────────────────────────

DO $$ BEGIN
    CREATE TYPE "Role" AS ENUM ('USER', 'RAQI', 'MODERATOR', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "PostStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "ReportStatus" AS ENUM ('PENDING', 'RESOLVED', 'DISMISSED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ── 2. TABLES CREATION ──────────────────────────────────────────────────────

-- 2.1 USERS
CREATE TABLE IF NOT EXISTS "users" (
    "id" VARCHAR(36) PRIMARY KEY,
    "email" VARCHAR(255) NOT NULL UNIQUE,
    "password_hash" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(50),
    "role" "Role" NOT NULL DEFAULT 'USER',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.2 RAQI PRACTITIONER PROFILES
CREATE TABLE IF NOT EXISTS "raqi_profiles" (
    "id" VARCHAR(36) PRIMARY KEY,
    "user_id" VARCHAR(36) NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
    "bio" TEXT,
    "certifications" TEXT,
    "specialties" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "session_price" DECIMAL(10, 2),
    "avatar_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.3 BOOKINGS
CREATE TABLE IF NOT EXISTS "bookings" (
    "id" VARCHAR(36) PRIMARY KEY,
    "user_id" VARCHAR(36) NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
    "raqi_id" VARCHAR(36) NOT NULL REFERENCES "raqi_profiles"("id") ON DELETE RESTRICT,
    "service_type" VARCHAR(255) NOT NULL,
    "start_time" TIMESTAMP(3) NOT NULL,
    "end_time" TIMESTAMP(3) NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "session_link" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "bookings_raqi_id_start_time_key" UNIQUE ("raqi_id", "start_time")
);
CREATE INDEX IF NOT EXISTS "bookings_user_id_idx" ON "bookings"("user_id");
CREATE INDEX IF NOT EXISTS "bookings_raqi_id_start_time_idx" ON "bookings"("raqi_id", "start_time");

-- 2.4 ARTICLES (KNOWLEDGE BASE & BLOG)
CREATE TABLE IF NOT EXISTS "articles" (
    "id" VARCHAR(36) PRIMARY KEY,
    "slug" VARCHAR(255) UNIQUE,
    "title" VARCHAR(500) NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category_key" VARCHAR(100) NOT NULL,
    "category_name" VARCHAR(100) NOT NULL,
    "author" VARCHAR(255) NOT NULL,
    "read_time" VARCHAR(50) NOT NULL,
    "cover_image" TEXT,
    "published_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3)
);
CREATE INDEX IF NOT EXISTS "articles_slug_idx" ON "articles"("slug");
CREATE INDEX IF NOT EXISTS "articles_category_key_idx" ON "articles"("category_key");
CREATE INDEX IF NOT EXISTS "articles_published_at_idx" ON "articles"("published_at");

-- 2.5 FORUM CATEGORIES
CREATE TABLE IF NOT EXISTS "forum_categories" (
    "id" VARCHAR(36) PRIMARY KEY,
    "slug" VARCHAR(255) NOT NULL UNIQUE,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "icon" VARCHAR(100) NOT NULL DEFAULT 'message-square',
    "order_index" INT NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.6 FORUM POSTS
CREATE TABLE IF NOT EXISTS "forum_posts" (
    "id" VARCHAR(36) PRIMARY KEY,
    "author_name" VARCHAR(255) NOT NULL,
    "title" VARCHAR(500) NOT NULL,
    "content" TEXT NOT NULL,
    "badge" VARCHAR(100) NOT NULL,
    "category_id" VARCHAR(36) REFERENCES "forum_categories"("id") ON DELETE SET NULL,
    "status" "PostStatus" NOT NULL DEFAULT 'PENDING',
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "is_locked" BOOLEAN NOT NULL DEFAULT false,
    "views_count" INT NOT NULL DEFAULT 0,
    "is_edited" BOOLEAN NOT NULL DEFAULT false,
    "edited_at" TIMESTAMP(3),
    "official_reply" TEXT,
    "moderator_note" TEXT,
    "likes_count" INT NOT NULL DEFAULT 0,
    "user_id" VARCHAR(36) REFERENCES "users"("id") ON DELETE SET NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3)
);
CREATE INDEX IF NOT EXISTS "forum_posts_status_created_at_idx" ON "forum_posts"("status", "created_at");
CREATE INDEX IF NOT EXISTS "forum_posts_category_id_idx" ON "forum_posts"("category_id");
CREATE INDEX IF NOT EXISTS "forum_posts_is_pinned_created_at_idx" ON "forum_posts"("is_pinned", "created_at");

-- 2.7 FORUM REPLIES
CREATE TABLE IF NOT EXISTS "forum_replies" (
    "id" VARCHAR(36) PRIMARY KEY,
    "post_id" VARCHAR(36) NOT NULL REFERENCES "forum_posts"("id") ON DELETE CASCADE,
    "user_id" VARCHAR(36) NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
    "content" TEXT NOT NULL,
    "is_official" BOOLEAN NOT NULL DEFAULT false,
    "is_edited" BOOLEAN NOT NULL DEFAULT false,
    "edited_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3)
);
CREATE INDEX IF NOT EXISTS "forum_replies_post_id_idx" ON "forum_replies"("post_id");

-- 2.8 POST LIKES
CREATE TABLE IF NOT EXISTS "post_likes" (
    "user_id" VARCHAR(36) NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "post_id" VARCHAR(36) NOT NULL REFERENCES "forum_posts"("id") ON DELETE CASCADE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("user_id", "post_id")
);

-- 2.9 FORUM REPORTS
CREATE TABLE IF NOT EXISTS "forum_reports" (
    "id" VARCHAR(36) PRIMARY KEY,
    "reporter_id" VARCHAR(36) NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
    "post_id" VARCHAR(36) REFERENCES "forum_posts"("id") ON DELETE CASCADE,
    "reply_id" VARCHAR(36) REFERENCES "forum_replies"("id") ON DELETE CASCADE,
    "reason" VARCHAR(255) NOT NULL,
    "details" TEXT,
    "status" "ReportStatus" NOT NULL DEFAULT 'PENDING',
    "resolution_note" TEXT,
    "resolved_by_id" VARCHAR(36) REFERENCES "users"("id") ON DELETE SET NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "forum_reports_status_created_at_idx" ON "forum_reports"("status", "created_at");

-- 2.10 MODERATION LOGS
CREATE TABLE IF NOT EXISTS "moderation_logs" (
    "id" VARCHAR(36) PRIMARY KEY,
    "moderator_id" VARCHAR(36) NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
    "action" VARCHAR(100) NOT NULL,
    "target_type" VARCHAR(100) NOT NULL,
    "target_id" VARCHAR(36) NOT NULL,
    "reason" TEXT,
    "metadata" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "moderation_logs_target_type_target_id_idx" ON "moderation_logs"("target_type", "target_id");
CREATE INDEX IF NOT EXISTS "moderation_logs_created_at_idx" ON "moderation_logs"("created_at");

-- 2.11 SITE SETTINGS
CREATE TABLE IF NOT EXISTS "site_settings" (
    "id" VARCHAR(36) PRIMARY KEY DEFAULT 'default',
    "banner_active" BOOLEAN NOT NULL DEFAULT true,
    "banner_text" TEXT,
    "hero_title" TEXT,
    "hero_subtitle" TEXT,
    "whatsapp" VARCHAR(50) NOT NULL DEFAULT '+966500000000',
    "support_email" VARCHAR(255) NOT NULL DEFAULT 'support@roqia.com',
    "session_duration" INT NOT NULL DEFAULT 45,
    "booking_notice" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.12 AUDIO TRACKS
CREATE TABLE IF NOT EXISTS "audio_tracks" (
    "id" VARCHAR(36) PRIMARY KEY,
    "title" VARCHAR(255) NOT NULL,
    "reciter" VARCHAR(255) NOT NULL,
    "duration" VARCHAR(50),
    "category" VARCHAR(100) NOT NULL DEFAULT 'شاملة',
    "src" TEXT,
    "order_index" INT NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.13 SEO PAGE META
CREATE TABLE IF NOT EXISTS "seo_page_meta" (
    "id" VARCHAR(36) PRIMARY KEY,
    "page_key" VARCHAR(255) NOT NULL UNIQUE,
    "page_url" TEXT NOT NULL,
    "meta_title" TEXT,
    "meta_desc" TEXT,
    "keywords" TEXT,
    "canonical" TEXT,
    "og_title" TEXT,
    "og_desc" TEXT,
    "og_image" TEXT,
    "twitter_card" VARCHAR(50) DEFAULT 'summary_large_image',
    "robots_index" BOOLEAN NOT NULL DEFAULT true,
    "robots_follow" BOOLEAN NOT NULL DEFAULT true,
    "schema_json" TEXT,
    "focus_keyword" VARCHAR(255),
    "custom_slug" VARCHAR(255),
    "alt_text" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.14 SEO REDIRECTS
CREATE TABLE IF NOT EXISTS "seo_redirects" (
    "id" VARCHAR(36) PRIMARY KEY,
    "from_path" VARCHAR(500) NOT NULL UNIQUE,
    "to_url" TEXT NOT NULL,
    "status_code" INT NOT NULL DEFAULT 301,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "note" TEXT,
    "hits_count" INT NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "seo_redirects_from_path_idx" ON "seo_redirects"("from_path");

-- 2.15 SEO ISSUES
CREATE TABLE IF NOT EXISTS "seo_issues" (
    "id" VARCHAR(36) PRIMARY KEY,
    "page_key" VARCHAR(255) NOT NULL UNIQUE,
    "page_url" TEXT NOT NULL,
    "page_title" TEXT,
    "seo_score" INT NOT NULL DEFAULT 0,
    "issues" TEXT NOT NULL,
    "scanned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.16 ASSESSMENTS (استبيان التقييم الذاتي)
CREATE TABLE IF NOT EXISTS "assessments" (
    "id" VARCHAR(36) PRIMARY KEY,
    "session_token" VARCHAR(255) NOT NULL UNIQUE,
    "status" VARCHAR(50) NOT NULL DEFAULT 'started',
    "quick_answers" TEXT,
    "detailed_answers" TEXT,
    "recommendation" VARCHAR(100),
    "consent_given" BOOLEAN NOT NULL DEFAULT false,
    "consent_version" VARCHAR(50),
    "consent_at" TIMESTAMP(3),
    "contact_name" VARCHAR(255),
    "contact_email" VARCHAR(255),
    "contact_phone" VARCHAR(50),
    "preferred_contact" VARCHAR(50),
    "preferred_language" VARCHAR(20),
    "preferred_day" VARCHAR(50),
    "preferred_time" VARCHAR(50),
    "service_requested" VARCHAR(100),
    "admin_notes" TEXT,
    "assigned_raqi_id" VARCHAR(36),
    "booking_id" VARCHAR(36),
    "submitted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "assessments_status_created_at_idx" ON "assessments"("status", "created_at");
CREATE INDEX IF NOT EXISTS "assessments_session_token_idx" ON "assessments"("session_token");

-- ── 3. DEFAULT INITIAL SEED DATA (DOLLAR QUOTED) ────────────────────────────

-- 3.1 Default Site Setting
INSERT INTO "site_settings" (
    "id",
    "banner_active",
    "banner_text",
    "hero_title",
    "hero_subtitle",
    "whatsapp",
    "support_email",
    "session_duration",
    "booking_notice"
)
VALUES (
    'default',
    true,
    $$جميع الرقاة لدينا معتمدون ومجازون في قراءة القرآن الكريم والسنة النبوية الصحيحة بلا بدع$$,
    $$منصة الرقية الشرعية المعتمدة أونلاين$$,
    $$تواصل مباشرة بالصوت والصورة مع نخبة من الرقاة والمشايخ المعتمدين والمجازين شرعياً في سرية وأمان تام$$,
    '+966500000000',
    'support@roqia.com',
    45,
    $$يجب تواجد محرم للنساء أثناء الجلسة المرئية$$
)
ON CONFLICT ("id") DO UPDATE SET
    "banner_text" = EXCLUDED."banner_text",
    "hero_title" = EXCLUDED."hero_title",
    "hero_subtitle" = EXCLUDED."hero_subtitle",
    "booking_notice" = EXCLUDED."booking_notice";

-- 3.2 Default Admin User (Password: Admin@Ruqyah2024!)
INSERT INTO "users" (
    "id",
    "email",
    "password_hash",
    "name",
    "phone",
    "role",
    "is_active"
)
VALUES (
    'usr_admin_default_001',
    'admin@ruqyah-online.com',
    '$2a$12$6qH36kglKzGZJb4c.0pP3.s7FqF0xQ.0VnO8G0yS2A6dYqUq7qZ6q',
    $$مشرف المنصة$$,
    '+966500000000',
    'ADMIN',
    true
)
ON CONFLICT ("email") DO NOTHING;

-- 3.3 Default Raqi Practitioners
INSERT INTO "users" (
    "id",
    "email",
    "password_hash",
    "name",
    "phone",
    "role",
    "is_active"
)
VALUES 
(
    'usr_raqi_omar_001',
    'omar.qasim@ruqyah-online.com',
    '$2a$12$6qH36kglKzGZJb4c.0pP3.s7FqF0xQ.0VnO8G0yS2A6dYqUq7qZ6q',
    $$الشيخ عمر القاسم$$,
    '+966511111111',
    'RAQI',
    true
),
(
    'usr_raqi_yusuf_002',
    'yusuf.nablusi@ruqyah-online.com',
    '$2a$12$6qH36kglKzGZJb4c.0pP3.s7FqF0xQ.0VnO8G0yS2A6dYqUq7qZ6q',
    $$د. يوسف النابلسي$$,
    '+966522222222',
    'RAQI',
    true
)
ON CONFLICT ("email") DO NOTHING;

INSERT INTO "raqi_profiles" (
    "id",
    "user_id",
    "bio",
    "certifications",
    "specialties",
    "is_available",
    "session_price"
)
VALUES
(
    'rqp_omar_001',
    'usr_raqi_omar_001',
    $$مختص في الرقية الشرعية والطب النبوي مع إجازة في القراءات العشر.$$,
    $$إجازة في القراءات العشر — جامعة الأزهر الشريف$$,
    ARRAY['سحر', 'عين', 'مس', 'تحصين أطفال']::TEXT[],
    true,
    150.00
),
(
    'rqp_yusuf_002',
    'usr_raqi_yusuf_002',
    $$استشاري التوجيه النفسي والأسري مع خبرة في الرقية التشخيصية.$$,
    $$دكتوراه في علم النفس الإسلامي — استشاري رقية شرعية معتمد$$,
    ARRAY['استشارة تشخيصية', 'توجيه أسري', 'علاج وسواس']::TEXT[],
    true,
    200.00
)
ON CONFLICT ("user_id") DO NOTHING;

-- 3.4 Default Forum Categories
INSERT INTO "forum_categories" (
    "id",
    "slug",
    "name",
    "description",
    "icon",
    "order_index"
)
VALUES
('cat_general', 'general', $$استفسارات شرعية عامة$$, $$أسئلة حول أحكام الرقية وضوابطها الشرعية$$, 'help-circle', 1),
('cat_experiences', 'healing-stories', $$تجارب شفاء وقصص واقعية$$, $$قصص ملهمة لمن مَنّ الله عليهم بالشفاء$$, 'heart', 2),
('cat_evil_eye', 'hasad-and-eye', $$العين والحسد والتحصين$$, $$كل ما يتعلق بأعراض الإصابة بالعين وكيفية دفعها$$, 'shield', 3)
ON CONFLICT ("slug") DO NOTHING;
