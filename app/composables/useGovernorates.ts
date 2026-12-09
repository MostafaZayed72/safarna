export interface Governorate {
  id: string
  ar: string
  en: string
}

export const EGYPT_GOVERNORATES: Governorate[] = [
  { id: 'cairo', ar: 'القاهرة', en: 'Cairo' },
  { id: 'giza', ar: 'الجيزة', en: 'Giza' },
  { id: 'alexandria', ar: 'الإسكندرية', en: 'Alexandria' },
  { id: 'north-coast', ar: 'الساحل الشمالي / مطروح', en: 'North Coast / Matrouh' },
  { id: 'south-sinai', ar: 'جنوب سيناء (شرم الشيخ / دهب)', en: 'South Sinai (Sharm / Dahab)' },
  { id: 'red-sea', ar: 'البحر الأحمر (الغردقة / الجونة)', en: 'Red Sea (Hurghada / Gouna)' },
  { id: 'luxor', ar: 'الأقصر', en: 'Luxor' },
  { id: 'aswan', ar: 'أسوان', en: 'Aswan' },
  { id: 'dakahlia', ar: 'الدقهلية (المنصورة)', en: 'Dakahlia (Mansoura)' },
  { id: 'sharqia', ar: 'الشرقية (الزقازيق)', en: 'Sharqia (Zagazig)' },
  { id: 'gharbia', ar: 'الغربية (طنطا)', en: 'Gharbia (Tanta)' },
  { id: 'qalyubia', ar: 'القليوبية (بنها)', en: 'Qalyubia (Banha)' },
  { id: 'monufia', ar: 'المنوفية (شبين الكوم)', en: 'Monufia' },
  { id: 'beheira', ar: 'البحيرة (دمنهور)', en: 'Beheira (Damanhour)' },
  { id: 'kafr-el-sheikh', ar: 'كفر الشيخ', en: 'Kafr El Sheikh' },
  { id: 'damietta', ar: 'دمياط', en: 'Damietta' },
  { id: 'port-said', ar: 'بورسعيد', en: 'Port Said' },
  { id: 'ismailia', ar: 'الإسماعيلية', en: 'Ismailia' },
  { id: 'suez', ar: 'السويس', en: 'Suez' },
  { id: 'north-sinai', ar: 'شمال سيناء (العريش)', en: 'North Sinai (Arish)' },
  { id: 'fayoum', ar: 'الفيوم', en: 'Fayoum' },
  { id: 'beni-suef', ar: 'بني سويف', en: 'Beni Suef' },
  { id: 'minya', ar: 'المنيا', en: 'Minya' },
  { id: 'asyut', ar: 'أسيوط', en: 'Asyut' },
  { id: 'sohag', ar: 'سوهاج', en: 'Sohag' },
  { id: 'qena', ar: 'قنا', en: 'Qena' },
  { id: 'new-valley', ar: 'الوادي الجديد', en: 'New Valley' }
]

export const POPULAR_ROUTES = [
  { fromAr: 'القاهرة', toAr: 'شرم الشيخ', fromEn: 'Cairo', toEn: 'Sharm El-Sheikh', durationAr: '6 ساعات', durationEn: '6 hrs' },
  { fromAr: 'القاهرة', toAr: 'الغردقة', fromEn: 'Cairo', toEn: 'Hurghada', durationAr: '5 ساعات', durationEn: '5 hrs' },
  { fromAr: 'القاهرة', toAr: 'الإسكندرية', fromEn: 'Cairo', toEn: 'Alexandria', durationAr: '2.5 ساعة', durationEn: '2.5 hrs' },
  { fromAr: 'القاهرة', toAr: 'الساحل الشمالي', fromEn: 'Cairo', toEn: 'North Coast', durationAr: '3.5 ساعات', durationEn: '3.5 hrs' },
  { fromAr: 'القاهرة', toAr: 'الأقصر وأسوان', fromEn: 'Cairo', toEn: 'Luxor & Aswan', durationAr: 'رحلات سياحية', durationEn: 'Tour Trips' },
  { fromAr: 'مطار القاهرة', toAr: 'جميع المحافظات', fromEn: 'Cairo Airport', toEn: 'All Governorates', durationAr: 'استقبال VIP', durationEn: 'VIP Pickup' }
]
