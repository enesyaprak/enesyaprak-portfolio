/**
 * Kişisel bilgiler. Köşeli parantezli değerler placeholder; gerçek bilgiyle değiştir.
 * Ana sayfanın tamamı bu dosyadan + content/ klasöründen beslenir.
 */
import type { IconName } from '../components/icons';

export interface StackGroup {
  title: string;
  items: { name: string; icon?: IconName }[];
}
export interface WorkItem {
  title: string;
  text: string;
  /** Karttaki çizim (src/components/home/Work.astro). */
  visual: 'gitops' | 'llm' | 'nexus' | 'kopya' | 'gitlab' | 'pipefail';
}
export interface CareerItem {
  period: string;
  role: string;
  org: string;
  orgUrl?: string;
  text?: string;
  current?: boolean;
}
export interface EducationItem {
  school: string;
  detail?: string;
  period?: string;
  note?: string;
}
export interface SocialItem {
  label: string;
  handle: string;
  url: string;
  icon: IconName;
}

export const profile = {
  /** Hakkımda bölümündeki fotoğraf; public/ altındaki yol. Boşsa gösterilmez. */
  photo: '/enes.jpg' as string,

  timeZone: 'Europe/Istanbul',

  intro:
    'Merhaba, ben Enes. DevOps mühendisiyim; sistemleri otomatize etmeyi, iyi mimariler tasarlayıp canlıya almayı seviyorum. On-prem ve bulut altyapısı, Kubernetes ve CI/CD ile uğraşırken en çok keyif aldığım an, elle yapılan bir işin bir daha elle yapılmadığı andır.',

  /** Yaptığım işler. Müşteri adı, IP ve adres yazma. */
  work: [
    {
      title: "Production'ı GitOps'a geçirdim",
      text: "CI yeni imaj etiketini manifeste yazıyor, Argo CD kümeye uyguluyor. Kümede elle değiştirilen bir şey varsa self-heal onu Git'teki haline döndürüyor. İlk otomatik geçişte kesinti olmadı.",
      visual: 'gitops',
    },
    {
      title: "Kendi LLM sunucumuzu kurdum",
      text: "35 milyar parametreli açık model, GPU sunucusunda OpenAI uyumlu API olarak çalışıyor.",
      visual: 'llm',
    },
    {
      title: "Üç registry'yi Nexus'ta birleştirdim",
      text: "Docker imajları, npm ve NuGet paketleri artık tek yerde. Ortak GitLab CI şablonunu ve iki kümedeki 12 image pull secret'ı yeni adrese çevirdim, eskileri kapattım.",
      visual: 'nexus',
    },
    {
      title: "Production'ın birebir kopyasını teste kurdum",
      text: "72 servis imajı ve 7 veritabanı checksum kontrolüyle taşındı. Kopyadaki 83 container'ı production ile doğruladım, geri dönüş yedeği hep hazırdı.",
      visual: 'kopya',
    },
    {
      title: "Self-hosted GitLab'ı taşıdım",
      text: "Aynı sürüm, aynı secret'lar, aynı SSH host key'leri. Yazmayı dondurdum, yedeği checksum ile doğrulayıp geri yükledim, sonra DNS'i yeni sunucuya çevirdim.",
      visual: 'gitlab',
    },
    {
      title: "Yeşil görünen bozuk deploy'ları düzelttim",
      text: "Deploy başarısız olsa da CI yeşil kalıyordu; sebep eksik pipefail ayarıydı. Artık hata hattı durduruyor ve her deploy'dan önce doğrulanmış yedek alınıyor.",
      visual: 'pipefail',
    },
  ] as WorkItem[],

  stack: [
    {
      title: 'Container',
      items: [
        { name: 'Kubernetes', icon: 'kubernetes' },
        { name: 'Docker', icon: 'docker' },
        { name: 'Helm', icon: 'helm' },
      ],
    },
    {
      title: 'CI/CD ve GitOps',
      items: [
        { name: 'Argo CD', icon: 'argo' },
        { name: 'GitHub Actions', icon: 'githubactions' },
        { name: 'GitLab CI', icon: 'gitlab' },
        { name: 'Nexus', icon: 'sonatype' },
      ],
    },
    {
      title: 'Altyapı ve kod',
      items: [
        { name: 'Terraform', icon: 'terraform' },
        { name: 'Ansible', icon: 'ansible' },
        { name: 'Linux', icon: 'linux' },
        { name: 'Bash', icon: 'gnubash' },
        { name: 'Python', icon: 'python' },
        { name: 'Go', icon: 'go' },
      ],
    },
    {
      title: 'İzleme ve log',
      items: [
        { name: 'Prometheus', icon: 'prometheus' },
        { name: 'Grafana', icon: 'grafana' },
        { name: 'Graylog', icon: 'graylog' },
        { name: 'Datadog', icon: 'datadog' },
      ],
    },
    {
      title: 'Bulut ve sanallaştırma',
      items: [
        { name: 'AWS', icon: 'amazonwebservices' },
        { name: 'Proxmox', icon: 'proxmox' },
        { name: 'VMware', icon: 'vmware' },
      ],
    },
    {
      title: 'Ağ',
      items: [
        { name: 'Cloudflare', icon: 'cloudflare' },
        { name: 'FortiGate', icon: 'fortinet' },
        { name: 'Nginx Proxy Manager', icon: 'nginxproxymanager' },
      ],
    },
  ] as StackGroup[],

  career: [
    {
      period: "Ekim 2026'dan beri",
      role: 'DevOps Engineer',
      org: 'OctaPull',
      orgUrl: 'https://octapull.com',
      text: 'Proxmox ve VMware üzerinde on-prem altyapı, yanında bulut: Kubernetes kümeleri, CI/CD hatları, Graylog ile log yönetimi, izleme ve otomasyon.',
      current: true,
    },
    {
      period: 'Temmuz-Ağustos 2026',
      role: 'Sistem Stajyeri',
      org: 'Dardanel',
      orgUrl: 'https://www.dardanel.com.tr',
      text: 'Bilgi işlem ekibinde sistem yönetimi stajı.',
    },
    { period: 'Şubat-Mart 2025', role: 'Full Stack Stajyeri', org: 'Kodesis' },
    { period: 'Temmuz-Ağustos 2024', role: 'Full Stack Stajyeri', org: 'Hepro Mekatronik' },
  ] as CareerItem[],

  education: [
    { school: 'Melahat Ünügür Ortaokulu' },
    { school: 'Muzaffer Çil Anadolu Lisesi' },
    {
      school: 'Çanakkale Onsekiz Mart Üniversitesi',
      detail: 'Bilgisayar Mühendisliği, 2026',
    },
  ] as EducationItem[],

  socials: [
    { label: 'GitHub', handle: 'github.com/enesyaprak', url: 'https://github.com/enesyaprak', icon: 'github' },
    { label: 'LinkedIn', handle: 'linkedin.com/in/enesyaprak', url: 'https://www.linkedin.com/in/enesyaprak', icon: 'linkedin' },
  ] as SocialItem[],

  emails: ['enesyprkone@gmail.com'] as string[],
};
