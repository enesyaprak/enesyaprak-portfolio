/** [data-num] sayaçları görünür olunca 0'dan gerçek değere kayar. Hareket azaltılmışsa sayı olduğu gibi durur. */
import 'number-flow';

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const el = e.target as HTMLElement;
        (el.firstElementChild as HTMLElementTagNameMap['number-flow']).update(Number(el.dataset.num));
      }
    },
    { threshold: 0.8 }
  );
  for (const el of document.querySelectorAll<HTMLElement>('[data-num]')) {
    const flow = document.createElement('number-flow');
    flow.locales = 'tr-TR';
    flow.spinTiming = { duration: 1100, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' };
    el.replaceChildren(flow);
    flow.update(0);
    io.observe(el);
  }
}
