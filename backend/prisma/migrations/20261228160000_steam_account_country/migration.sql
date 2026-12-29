-- Steam gifts now go to the country the customer chooses: the "Egypt only" sentences saved with each game change.
-- Only our own sentences are replaced, word for word: a text staff rewrote stays as it is.
UPDATE "products" SET
  "regionNoteEn" = replace("regionNoteEn", 'For Steam accounts in Egypt only.', 'Choose the country of your Steam account before you pay.'),
  "regionNoteAr" = replace("regionNoteAr", 'لحسابات Steam في مصر فقط.', 'اختر دولة حساب Steam الخاص بك قبل الدفع.'),
  "termsEn" = replace("termsEn", '• It is for Steam accounts whose country is Egypt. Check it in Steam: Account details, Country.', '• Choose the country of your Steam account when you order. Check it in Steam: Account details, Country.'),
  "termsAr" = replace("termsAr", '• لحسابات Steam التي دولتها مصر. راجعها في Steam: تفاصيل الحساب، الدولة.', '• اختر دولة حساب Steam الخاص بك عند الطلب. راجعها في Steam: تفاصيل الحساب، الدولة.')
WHERE "kind" = 'STEAM_GAME';

UPDATE "product_faqs" f SET
  "answerEn" = replace(f."answerEn", 'Steam accounts whose country is Egypt. A gift for one country cannot be accepted by an account from another price region.', 'Steam accounts in Egypt and in the other countries of the list on this page. Choose the country of your own account: a gift for one country cannot be accepted by an account from another price region.'),
  "answerAr" = replace(f."answerAr", 'حسابات Steam التي دولتها مصر. لا يمكن لحساب من منطقة أسعار أخرى قبول الهدية.', 'حسابات Steam في مصر وفي باقي الدول الموجودة في القائمة في هذه الصفحة. اختر دولة حسابك أنت: لا يمكن لحساب من منطقة أسعار أخرى قبول الهدية.')
FROM "products" p
WHERE p."id" = f."productId" AND p."kind" = 'STEAM_GAME';
