-- The regions products are most often sold for: about 1,000 or more provider products each,
-- plus MENA and Egypt for our own market. Add any other region from the dashboard when needed.
-- Codes match the providers' own (GLB, EU, CIS, NA…) so products can be matched to them later.
-- Existing regions keep their names (ON CONFLICT DO NOTHING).
INSERT INTO "regions" ("id", "code", "nameEn", "nameAr", "isActive", "createdAt", "updatedAt")
SELECT gen_random_uuid(), v.code, v.name_en, v.name_ar, true, NOW(), NOW()
FROM (VALUES
  -- Areas
  ('GLB',   'Global',                        'عالمي'),
  ('ROW',   'Rest of the World',             'باقي دول العالم'),
  ('EU',    'Europe',                        'أوروبا'),
  ('NA',    'North America',                 'أمريكا الشمالية'),
  ('LATAM', 'Latin America',                 'أمريكا اللاتينية'),
  ('MENA',  'Middle East and North Africa',  'الشرق الأوسط وشمال أفريقيا'),
  ('ASIA',  'Asia',                          'آسيا'),
  ('CIS',   'CIS',                           'رابطة الدول المستقلة'),
  -- Countries
  ('US',    'United States',                 'الولايات المتحدة'),
  ('GB',    'United Kingdom',                'المملكة المتحدة'),
  ('CA',    'Canada',                        'كندا'),
  ('DE',    'Germany',                       'ألمانيا'),
  ('FR',    'France',                        'فرنسا'),
  ('IT',    'Italy',                         'إيطاليا'),
  ('ES',    'Spain',                         'إسبانيا'),
  ('NL',    'Netherlands',                   'هولندا'),
  ('TR',    'Türkiye',                       'تركيا'),
  ('SA',    'Saudi Arabia',                  'السعودية'),
  ('AE',    'United Arab Emirates',          'الإمارات'),
  ('EG',    'Egypt',                         'مصر'),
  ('AR',    'Argentina',                     'الأرجنتين'),
  ('AU',    'Australia',                     'أستراليا')
) AS v(code, name_en, name_ar)
ON CONFLICT ("code") DO NOTHING;
