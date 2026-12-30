/**
 * Açılıştaki deploy hattı simülasyonu.
 * git push: paket CI → Nexus → Argo CD yolunu gezer, sonra pod'lar sırayla yenilenir (surge 1).
 * Pod'a tıkla: silinir, ReplicaSet yenisini açar. +/−: replica sayısı.
 */
import 'number-flow';

type Phase = 'creating' | 'running' | 'terminating';
interface Pod {
  el: HTMLButtonElement;
  gen: number;
  node: number;
  phase: Phase;
}

const root = document.querySelector<HTMLElement>('[data-pipe]');
if (root) init(root);

function init(root: HTMLElement) {
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const nodeEls = [...root.querySelectorAll<HTMLElement>('[data-node]')];
  const lines = [...root.querySelectorAll<HTMLElement>('[data-ln]')];
  const push = $<HTMLButtonElement>('[data-push]');
  const log = $<HTMLElement>('[data-log]');
  const live = $<HTMLElement>('[data-live]');
  const ver = $<HTMLElement>('[data-ver]');
  const count = $<HTMLElement>('[data-count]');
  const scaleBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-scale]')];

  const MIN = 1;
  const MAX = 9;
  const PER_NODE = 4;
  let desired = 6;
  let patch = 2;
  let gen = 0;
  let rolling = false;
  let pods: Pod[] = [];

  const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
  const suffix = () => Math.random().toString(36).slice(2, 5).padEnd(3, 'x');

  function say(text: string, announce = false) {
    const li = document.createElement('li');
    li.textContent = text;
    log.prepend(li);
    while (log.children.length > 2) log.lastElementChild!.remove();
    if (announce) live.textContent = text;
  }

  function setPhase(p: Pod, phase: Phase) {
    p.phase = phase;
    p.el.dataset.phase = phase;
    p.el.setAttribute('aria-label', `Pod ${p.el.textContent}, ${phase === 'running' ? 'çalışıyor. Öldür' : 'açılıyor'}`);
  }

  function addPod(phase: Phase) {
    const load = nodeEls.map((_, i) => pods.filter((p) => p.node === i).length);
    const node = load.indexOf(Math.min(...load));
    if (load[node] >= PER_NODE) return;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'pod';
    el.textContent = suffix();
    el.dataset.gen = phase === 'creating' && gen > 0 ? '1' : '0';
    const pod: Pod = { el, gen, node, phase };
    setPhase(pod, phase);
    el.addEventListener('click', () => kill(pod));
    pods.push(pod);
    nodeEls[node].append(el);
    if (phase === 'creating') {
      window.setTimeout(() => {
        if (pod.phase === 'creating') setPhase(pod, 'running');
        reconcile();
      }, 650);
    }
  }

  function removePod(pod: Pod) {
    if (pod.phase === 'terminating') return;
    setPhase(pod, 'terminating');
    window.setTimeout(() => {
      pod.el.remove();
      pods = pods.filter((p) => p !== pod);
      reconcile();
    }, 260);
  }

  function kill(pod: Pod) {
    if (pod.phase !== 'running') return;
    const next = pod.el.nextElementSibling ?? pod.el.previousElementSibling;
    if (document.activeElement === pod.el) (next as HTMLElement | null)?.focus();
    say(`Pod ${pod.el.textContent} öldü. ReplicaSet fark etti, yenisini açıyor`, true);
    removePod(pod);
  }

  /** İstenen durum ile gerçek durumu eşitler; her değişiklikten sonra çağrılır. */
  function reconcile() {
    if (pods.some((p) => p.phase === 'terminating')) return;
    const starting = pods.filter((p) => p.phase === 'creating').length;
    const old = pods.filter((p) => p.gen !== gen);

    if (pods.length < desired) {
      for (let i = pods.length; i < desired; i++) addPod('creating');
      return;
    }
    if (starting) return;
    if (pods.length > desired) {
      removePod(old[0] ?? pods[pods.length - 1]);
      return;
    }
    if (old.length) {
      addPod('creating');
      return;
    }
    if (rolling) {
      rolling = false;
      push.removeAttribute('aria-disabled');
      root.querySelectorAll<HTMLElement>('[data-st]').forEach((s) => delete s.dataset.state);
      say(`${ver.textContent} yayında, kesinti olmadı`, true);
    }
  }

  async function travel(i: number) {
    const dot = lines[i]?.firstElementChild as HTMLElement | null;
    if (!dot || reduce.matches || !lines[i].offsetWidth) return;
    await dot.animate(
      [
        { opacity: 1, transform: 'translateX(0)' },
        { opacity: 1, transform: `translateX(${lines[i].offsetWidth}px)` },
      ],
      { duration: 420, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' }
    ).finished;
  }

  async function deploy() {
    if (rolling) return;
    rolling = true;
    push.setAttribute('aria-disabled', 'true');
    patch += 1;
    const next = `v1.4.${patch}`;
    const steps: [string, string, number][] = [
      ['ci', `Testler geçti, ${next} imajı hazır`, 900],
      ['reg', `${next} Nexus'a yüklendi, manifestteki etiket değişti`, 500],
      ['argo', "Argo CD Git'teki farkı gördü, kümeye uyguluyor", 700],
    ];
    say(`${next} gönderildi`, true);
    for (const [i, [id, text, ms]] of steps.entries()) {
      await travel(i);
      const st = $<HTMLElement>(`[data-st="${id}"]`);
      st.dataset.state = 'run';
      await wait(ms);
      st.dataset.state = 'ok';
      say(text);
      await wait(250);
    }
    await travel(3);
    gen += 1;
    pods.forEach((p) => (p.el.dataset.gen = '0'));
    ver.textContent = next;
    reconcile();
  }

  function scale(by: number) {
    const to = Math.min(MAX, Math.max(MIN, desired + by));
    if (to === desired) return;
    desired = to;
    (count.firstElementChild as { update?: (n: number) => void } | null)?.update?.(desired);
    scaleBtns[0].disabled = desired === MIN;
    scaleBtns[1].disabled = desired === MAX;
    say(`Replica sayısı ${desired} oldu`, true);
    reconcile();
  }

  /* kurulum: sunucudan gelen duran pod'ların yerine tıklanabilir olanlar */
  nodeEls.forEach((n) => n.replaceChildren());
  for (let i = 0; i < desired; i++) addPod('running');
  const flow = document.createElement('number-flow') as HTMLElement & { update: (n: number) => void };
  count.replaceChildren(flow);
  flow.update(desired);

  push.addEventListener('click', deploy);
  scaleBtns.forEach((b) => b.addEventListener('click', () => scale(Number(b.dataset.scale))));

  /* Açılışta bir kez kendiliğinden çalışır ki ne olduğu anlaşılsın. */
  if (!reduce.matches) {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        window.setTimeout(deploy, 1400);
      },
      { threshold: 0.6 }
    );
    io.observe(root);
  }
}
