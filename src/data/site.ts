export const site = {
  name: 'Enes Yaprak',
  title: 'DevOps Engineer',
  url: 'https://enesyaprak.com',
  description:
    'Enes Yaprak, DevOps mühendisi. Kubernetes, GitOps ve CI/CD üzerine yaptığım işler, açık kaynak projeler ve notlar.',
  location: 'Eskişehir',
} as const;

/** Üst menü. */
export const nav = [
  { href: '/#isler', label: 'İşler' },
  { href: '/#projeler', label: 'Projeler' },
  { href: '/#hakkimda', label: 'Hakkımda' },
  { href: '/blog/', label: 'Blog' },
  { href: '/#iletisim', label: 'İletişim' },
] as const;
