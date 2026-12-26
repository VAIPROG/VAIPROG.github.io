import { getCollection } from 'astro:content';
import { projects } from '@/data/projects';
import { labs } from '@/data/labs';
import { projectEmails, socials } from '@/data/reach';
import { en } from '@/i18n/translations/en';
import { ru } from '@/i18n/translations/ru';
import { zh } from '@/i18n/translations/zh';

const site = 'https://vai-rice.space/';
const translations: Record<string, Record<string, string>> = { ru, en, zh };
const statusNames = {
  live: 'Published',
  indev: 'In development',
  comingsoon: 'Announced',
  ideation: 'Ideas',
};
const md = (lines: string[]) => lines.join('\n') + '\n';

export async function getStaticPaths() {
  const catalogue = projects.map(({ name, status, desc, descKey, url, github, stack }) => {
    const description = descKey
      ? Object.fromEntries(Object.entries(translations).map(([lang, t]) => [lang, t[descKey]]))
      : desc;
    return { name, status, description, url, github, stack };
  });
  const apps = labs.map(({ name, url, desc }) => ({ name, url: new URL(url, site).href, description: desc }));
  const emails = projectEmails.map(({ label, email }) => ({ topic: label, email }));
  const profiles = socials.map(({ name, handle, url }) => ({ name, handle, url }));
  const posts = (await getCollection('blog'))
    .map(({ id, data }) => ({
      key: data.translationKey || id,
      lang: data.lang,
      title: data.title,
      description: data.description,
      published: data.pubDate.toISOString(),
      updated: data.updatedDate?.toISOString(),
      tags: data.tags,
      url: site + 'blog/' + id + '/',
    }))
    .sort(
      (a, b) =>
        b.published.localeCompare(a.published) || a.key.localeCompare(b.key) || a.lang.localeCompare(b.lang),
    );
  const profile = {
    schemaVersion: 1,
    name: 'Vadim',
    displayName: 'VAI_PROG',
    github: 'VAIPROG',
    biography: site + 'for-ai/AGENTS.md',
    interests: ['Rust', 'WebAssembly', 'Compilers', 'Networking', 'Bots', 'Vue'],
    source: 'https://github.com/VAIPROG/VAIPROG.github.io',
    site,
    statistics: site + 'data/stats.json',
    statusNames,
    projects: catalogue,
    apps,
    emails,
    profiles,
    posts,
  };
  const files = {
    'profile.json': JSON.stringify(profile, null, 2) + '\n',
    'projects.md': md([
      '# VAI_PROG | Projects',
      '',
      'Status comes from the [portfolio](https://vai-rice.space/#projects). Check the repository for version tags and supported platforms. Announced projects and ideas may have reserved URLs.',
      '',
      ...Object.entries(statusNames).flatMap(([key, title]) => [
        '## ' + title,
        '',
        ...catalogue
          .filter((p) => p.status === key)
          .flatMap((p) => [
            '### ' + p.name,
            '',
            typeof p.description === 'string' ? p.description : (p.description?.en ?? ''),
            '',
            [
              p.github && '[Repository](' + p.github + ')',
              p.url && key === 'live' && '[Project link](' + p.url + ')',
              p.stack?.join(' · '),
            ]
              .filter(Boolean)
              .join(' | '),
            '',
          ]),
      ]),
      '## Rust and WebAssembly apps',
      '',
      ...apps.map(
        (a) =>
          '- [' +
          a.name +
          '](' +
          a.url +
          ') ' +
          (typeof a.description === 'string' ? a.description : a.description?.en),
      ),
    ]),
    'contacts.md': md([
      '# VAI_PROG | Contact directory',
      '',
      'Choose General for personal messages or Partnerships for business enquiries. Use a project inbox for questions about that project. The [contact panel](https://vai-rice.space/#contact) offers the same choices.',
      '',
      '## Email by topic',
      '',
      ...emails.map((e) => '- ' + e.topic + ' · ' + e.email),
      '',
      '## Public accounts and channels',
      '',
      'Telegram DM is a direct contact. The Kumir 3 Telegram link is a project channel. Older handles remain in use on some platforms.',
      '',
      ...profiles.map((p) => '- [' + p.name + '](' + p.url + ') · ' + p.handle),
    ]),
    'journal.md': md([
      '# VAI_PROG | Journal',
      '',
      'Each entry groups translations of one article. Dates refer to publication in UTC. Follow the language link for code, examples and source references.',
      '',
      ...Array.from(new Set(posts.map((p) => p.key))).flatMap((key) => {
        const group = posts.filter((p) => p.key === key);
        const post = group.find((p) => p.lang === 'en') ?? group[0];
        return [
          '## ' + post.title,
          '',
          post.published.slice(0, 10) + ' · ' + post.tags.join(', '),
          '',
          post.description,
          '',
          group.map((p) => '[' + p.lang.toUpperCase() + '](' + p.url + ')').join(' | '),
          '',
        ];
      }),
    ]),
  };
  return Object.entries(files).map(([file, body]) => ({ params: { file }, props: { body } }));
}
export function GET({ props }: { props: { body: string } }) {
  return new Response(props.body);
}
