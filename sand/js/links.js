// Every address an answer may point to. The AI can only name an id; the page turns it into one of these, or drops it.
// When this page moves into the real site, change SITE (for example to '' for same-site links).
export const SITE = 'https://akaushik.org';
const post = (slug, label) => ({ label, url: SITE + '/writing/' + slug });
export const LINKS = {
  about: { label: 'About', url: '#about' }, contact: { label: 'Contact', url: '#contact' }, studios: { label: 'The small studios', url: '#studios' },
  neev: { label: 'Neev', url: '#neev' }, vericite: { label: 'VeriCite', url: '#vericite' }, bluehost: { label: 'Bluehost AI Builder', url: '#bluehost' }, curat: { label: 'curat.money', url: '#curat' }, trellis: { label: 'Trellis', url: '#trellis' }, effisite: { label: 'EffiSite', url: '#effisite' }, clusterbid: { label: 'ClusterBid', url: '#clusterbid' },
  'essay-msme': post('ai-for-msme', 'Essay: Notes on bringing AI to an MSME'), 'essay-micrograd': post('micrograd-makemore', 'Essay: What I learned building micrograd and makemore'), 'essay-tei': post('fastembed-to-tei', 'Essay: From Fastembed to TEI'), 'essay-renaming': post('renaming-projects', 'Essay: Renaming six projects on the same day'),
  'essay-trellis': post('trellis', 'Essay: Trellis, an engineering process for AI coding agents'), 'essay-trellis-1': post('trellis-1-0-stable', 'Essay: Trellis 1.0'), 'essay-trellis-rc': post('trellis-1-0-rc', 'Essay: Trellis 1.0-rc'), 'essay-loops': post('trellis-loop-era', 'Essay: Loops need brakes'), 'essay-gptx': post('gptx-in-trellis', 'Essay: GPTx, GPT agents inside Claude Code'),
  'essay-hooks': post('native-git-hooks-for-non-node', 'Essay: Native git hooks without Node'), 'essay-stack': post('process-gate-stack-profiles', 'Essay: Where the process bends without breaking'), 'essay-playbook': post('best-practices-into-trellis', 'Essay: Folding a large-codebase playbook into Trellis'), 'essay-portfolio': post('building-this-portfolio', 'Essay: Building this portfolio'),
};
