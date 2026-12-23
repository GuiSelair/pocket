import { getMessages } from '@/i18n';

const messages = getMessages();

export const siteConfig = {
  name: messages.meta.title,
  title: messages.meta.title,
  titleSuffix: ` · ${messages.meta.title}`,
  description: messages.meta.description,
  repositoryUrl: 'https://github.com/GuiSelair/pocket',
} as const;
