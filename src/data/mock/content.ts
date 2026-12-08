/** DEMO CONTENT — reviews, FAQ and gallery entries are samples, not real customers or work. */
import type { Faq, GalleryCategory, GalleryItem, Review } from "@/types";

export const mockReviews: Review[] = [
  {
    id: "r1",
    authorName: "Nümunə müştəri A.",
    rating: 5,
    text: "Növbə sistemi çox rahatdır, heç gözləmədən yuma yerini gördüm.",
    serviceName: "Kompleks yuma",
    branchName: "Glossify Filial 1",
    createdAt: "2026-10-04",
    isDemo: true,
  },
  {
    id: "r2",
    authorName: "Nümunə müştəri R.",
    rating: 5,
    text: "Keramik örtükdən sonra maşın tamam fərqli görünür. Komanda diqqətli idi.",
    serviceName: "Keramik örtük (1 il)",
    branchName: "Glossify Filial 2",
    createdAt: "2026-09-21",
    isDemo: true,
  },
  {
    id: "r3",
    authorName: "Nümunə müştəri K.",
    rating: 4,
    text: "Polirovkanın nəticəsi əla oldu, cızıqlar demək olar ki, qalmadı.",
    serviceName: "Çoxmərhələli polirovka",
    branchName: "Glossify Filial 3",
    createdAt: "2026-08-30",
    isDemo: true,
  },
  {
    id: "r4",
    authorName: "Nümunə müştəri N.",
    rating: 5,
    text: "Gecə saatında da xidmət aldım, 24/7 rejim həqiqətən işləyir.",
    serviceName: "Premium xarici yuma + vosk",
    branchName: "Glossify Filial 1",
    createdAt: "2026-08-12",
    isDemo: true,
  },
  {
    id: "r5",
    authorName: "Nümunə müştəri T.",
    rating: 5,
    text: "Daxili dərin təmizlikdən sonra salon yeni kimi iy verir.",
    serviceName: "Daxili dərin təmizlik",
    branchName: "Glossify Filial 2",
    createdAt: "2026-07-19",
    isDemo: true,
  },
  {
    id: "r6",
    authorName: "Nümunə müştəri E.",
    rating: 4,
    text: "Fara bərpası sürətli və səliqəli oldu.",
    serviceName: "Fara bərpası",
    branchName: "Glossify Filial 3",
    createdAt: "2026-07-02",
    isDemo: true,
  },
];

export const mockFaqs: Faq[] = [
  {
    id: "f1",
    question: "Filiallar həftənin hansı günləri və saatlarında işləyir?",
    answer: "Glossify-ın bütün filialları həftənin 7 günü, gecə-gündüz (24/7) fəaliyyət göstərir.",
    sortOrder: 1,
  },
  {
    id: "f2",
    question: "Yuma üçün əvvəlcədən rezervasiya lazımdırmı?",
    answer:
      "Xeyr. Avtomobil yuma canlı növbə ilə işləyir: filialı seçirsiniz, boş yuma yerini görürsünüz və ya növbəyə qoşulursunuz. Ödəniş filialda aparılır.",
    sortOrder: 2,
  },
  {
    id: "f3",
    question: "Detailing xidmətləri üçün rezervasiya necə işləyir?",
    answer:
      "Detailing əvvəlcədən rezervasiya tələb edir. Xidməti, filialı və vaxtı seçirsiniz; xidmətin real müddəti boyu detailing postu sizin üçün ayrılır. Ödəniş rezervasiya zamanı onlayn aparılacaq.",
    sortOrder: 3,
  },
  {
    id: "f4",
    question: "Rezervasiyanı ləğv etsəm pul geri qaytarılırmı?",
    answer:
      "Ləğv şərtləri rezervasiya zamanı açıq göstəriləcək və təsdiq tələb olunacaq. Ləğvin vaxtından asılı olaraq müəyyən faiz tutula bilər; dəqiq qaydalar son versiyada elan olunacaq.",
    sortOrder: 4,
  },
  {
    id: "f5",
    question: "Qiymətlər avtomobilin növündən asılıdırmı?",
    answer: "Bəli. Qiymət və müddət Sedan, Krossover və SUV kateqoriyaları üzrə ayrıca müəyyən olunur.",
    sortOrder: 5,
  },
  {
    id: "f6",
    question: "Detailing üçün hissə-hissə ödəniş (kredit) mümkündürmü?",
    answer:
      "Bank tərəfdaşı ilə razılaşma tamamlandıqdan sonra 3, 6 və 12 aylıq hissə-hissə ödəniş təqdim etməyi planlaşdırırıq. Hesablamalar yalnız göstəricidir; son şərtləri bank müəyyən edəcək.",
    sortOrder: 6,
  },
  {
    id: "f7",
    question: "Bu saytdakı qiymətlər və ünvanlar real, yoxsa nümunədir?",
    answer:
      "Hazırkı versiyada qiymətlər, müddətlər, ünvanlar, rəylər və əlaqə məlumatları nümunə (demo) xarakterlidir və real deyil. Son məlumatlar idarəetmə panelindən daxil ediləcək.",
    sortOrder: 7,
  },
];

export const mockGalleryCategories: GalleryCategory[] = [
  { id: "wash", name: "Yuma" },
  { id: "polish", name: "Polirovka" },
  { id: "ceramic", name: "Keramik örtük" },
  { id: "interior", name: "Daxili" },
];

export const mockGallery: GalleryItem[] = [
  { id: "g1", title: "Kuzovun dərin yuması", category: "wash", beforeUrl: null, afterUrl: null, isDemo: true },
  { id: "g2", title: "Çoxmərhələli polirovka", category: "polish", beforeUrl: null, afterUrl: null, isDemo: true },
  { id: "g3", title: "Keramik örtük nəticəsi", category: "ceramic", beforeUrl: null, afterUrl: null, isDemo: true },
  { id: "g4", title: "Daxili dərin təmizlik", category: "interior", beforeUrl: null, afterUrl: null, isDemo: true },
  { id: "g5", title: "Fara bərpası", category: "polish", beforeUrl: null, afterUrl: null, isDemo: true },
  { id: "g6", title: "Disk və şin baxımı", category: "wash", beforeUrl: null, afterUrl: null, isDemo: true },
];
