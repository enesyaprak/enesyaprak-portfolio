# enesyaprak.com

Enes Yaprak'ın kişisel sitesi. Astro (statik) + GSAP + Lenis, Cloudflare Workers (Static Assets) üzerinde.

## Geliştirme

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # astro check + astro build → dist/
npm run preview    # build çıktısını önizle
npm run cf:dev     # dist/ klasörünü wrangler ile Workers gibi sun (_headers/_redirects dahil)
```

Node 24 (`.node-version`). TypeScript 5.9'da sabit; `typescript@7` `astro check` ile uyumsuz.

## İçerik

- Blog yazıları: `src/content/blog/*.md` — frontmatter: `title, description, pubDate, updatedDate?, tags[], draft, cover?`
- Projeler: `src/content/projects/*.md` — frontmatter: `title, summary, stack[], repo?, url?, demo? {in, out[]}, status (devam|yayinda|plan), featured, order`. `demo` karttaki örnektir: ne girer, ne çıkar.
- Kişisel bilgiler (tanıtım, işler, araçlar, kariyer, eğitim, sosyal hesaplar, e-posta, fotoğraf): `src/data/profile.ts`. İşlerde müşteri adı, IP ve adres yazma.
- Site adı / menü: `src/data/site.ts`
- Logolar: `src/icons/*.svg` (simple-icons). Dosyayı koymak yeter, listeye eklemek gerekmez.

## GitHub verisi

- Katkı takvimi, sayaçlar ve son push'lar build sırasında github.com/enesyaprak'tan çekilir (`src/utils/github.ts`, token gerekmez).
- GitHub'a ulaşılamazsa `src/data/contributions.json` ve `src/data/github-activity.json` yedekleri kullanılır. Yedekleri tazelemek için: `npm run contrib:snapshot`
- Gizlenecek repolar: `src/utils/github.ts` içindeki `HIDDEN` listesi.

## Tema

- Açık tema beyaz-mavi, koyu tema zümrüt (GitHub yeşili). Tokenlar `src/styles/tokens.css`.
- Seçim `localStorage`'da; ilk boyamadan önce `public/theme.js` uygular (CSP satır içi script'e izin vermediği için harici dosya; dışarıdan yalnızca Cloudflare ziyaretçi sayacına izin var, bkz. `public/_headers`).

YAML'da iki nokta (`: `) içeren değerleri tırnak içine al.

## Tasarım (30 Aralık 2026)

Sade ve şık: beyaz zemin, açık gri kartlar, tek vurgu rengi (açık temada mavi, koyu temada yeşil). Vurgu yalnızca hareket eden parçada, yeni sürümde ve bağlantılarda. Font: Archivo (başlık), IBM Plex Sans (metin), JetBrains Mono (kod).

Sıra: ad + deploy hattı, Neler yaptım (her işin kendi çizimi, `Work.astro` içinde `visual`), Açık kaynak projeler, araçlar (gruba göre süzülen logo duvarı), Hakkımda, GitHub, Blog, İletişim.

Deploy hattı `src/scripts/pipeline.ts`: gerçek kümeye bağlı değil, simülasyon. Pod silinince ReplicaSet yenisini açar, git push rolling update yapar, +/− replica sayısını değiştirir.

## Yapı

```
src/components/home   Pipeline, Work, Stack, About, Github, Contact
src/components        Nav, Footer, Icon, ProjectCard, PostRow, CopyButton, TagPill, ThemeToggle, BaseHead
src/layouts           BaseLayout, PostLayout (blog yazısı)
src/pages             index, projeler/, blog/, blog/[id], blog/etiket/[tag], rss.xml, 404
src/scripts           pipeline.ts (açılış), counters.ts (sayaçlar), motion.ts (GSAP + Lenis), nav.ts, copy.ts
src/styles            tokens.css (renk/font), global.css, prose.css (Markdown)
public/               _headers (güvenlik + cache), _redirects, robots.txt, og.png, enes.jpg, favicon.svg
```

Animasyonlar `prefers-reduced-motion` tercihine uyar; JS yoksa içerik olduğu gibi görünür.

## Cloudflare'e yayınlama (tek seferlik kurulum)

1. **Repo**: GitHub'a `main` dalıyla push et.
2. **Zone**: Cloudflare → Add domain → `enesyaprak.com` (Free). Verilen iki nameserver'ı not et.
3. **Registrar**: Nameserver'ları Cloudflare'inkilerle değiştir. WHOIS gizliliği açık, transfer kilidi açık. `enesyaprak.com` için otomatik yenileme **açık**, hediye domainler (`.online` vb.) için **kapalı**. Zone "Active" olana kadar bekle (e-posta gelir).
4. **Workers projesi**: Workers & Pages → Create → Workers → **Import a repository** → `enesyaprak/enesyaprak-portfolio`.
   - Project name: `enesyaprak-site` (wrangler.jsonc içindeki `name` ile aynı olmalı)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Node sürümü `.node-version` dosyasından (24) okunur; ek değişken gerekmez.
5. **Custom domain**: Worker → Settings → Domains & Routes → Add → Custom domain: `enesyaprak.com` ve `www.enesyaprak.com`. DNS kayıtlarını Cloudflare kendisi oluşturur; **elle önceden oluşturma**.
6. **www → apex**: Rules → Redirect Rules → Create: wildcard `https://www.*` → `https://${1}`, 301, "preserve query string".
7. **workers.dev → apex**: Worker → Settings → Domains & Routes → `workers.dev` adresini kapat (Disable). Böylece site yalnızca kendi alan adından sunulur.
8. **Hediye domainler**: Her birini zone olarak ekle, registrar'da NS'i değiştir, apex ve `www` için **proxied** (turuncu bulut) `AAAA 100::` kaydı oluştur, aynı Bulk Redirect listesine `https://enesyaprak.online/` → `https://enesyaprak.com/` (include subdomains + subpath + preserve suffix/query, 301) ekle.
9. **E-posta**: Email → Email Routing → etkinleştir (MX/SPF/DKIM otomatik eklenir) → Destination addresses: Gmail adresini ekle ve gelen doğrulama linkine tıkla → Routing rules: `iletisim` → Gmail. Gmail dışı bir adresten test gönder.
   - İsteğe bağlı "Send mail as": Google hesabında 2 adımlı doğrulama → App Password → Gmail Ayarlar → Accounts → "Send mail as" → `iletisim@enesyaprak.com`, SMTP `smtp.gmail.com:587`, TLS, kullanıcı adı tam Gmail adresi. SPF kaydını `v=spf1 include:_spf.mx.cloudflare.net include:_spf.google.com ~all` yap, `_dmarc` TXT ekle: `v=DMARC1; p=none; rua=mailto:iletisim@enesyaprak.com`.
10. **SSL/TLS**: Full (strict), Always Use HTTPS açık.

### Deploy sonrası kontrol

```bash
curl -I https://www.enesyaprak.com            # 301 → https://enesyaprak.com/
curl -I https://enesyaprak.online/blog/?x=1   # 301 → https://enesyaprak.com/blog/?x=1
curl -I https://enesyaprak.com | grep -i content-security-policy
dig MX enesyaprak.com +short
```

Elle deploy gerekirse (Git bağlantısı olmadan): `npx wrangler login && npm run build && npm run cf:deploy`. Yerel test: `npm run build && npm run cf:dev`.

