import { Code2, Nfc, type LucideIcon } from 'lucide-react';

export type Venture = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  role?: string;
  tags: string[];
  icon: LucideIcon;
  link?: string;
};

export const ventures: Venture[] = [
  {
    id: 'gray-angle',
    name: 'Gray Angle LLC',
    tagline: 'Tap-to-open NFC solutions for businesses',
    description:
      'Gray Angle connects physical locations to useful digital experiences. A tap on a small NFC tag can open a customer review page, a guest guide or an employee clock-in page on a compatible phone. The team also builds the websites and pages behind those touchpoints and offers branding, digital marketing and ongoing system management.',
    tags: ['NFC touchpoints', 'Customer reviews', 'Digital guides', 'Employee attendance'],
    icon: Nfc,
  },
  {
    id: 'codewaft',
    name: 'CodeWaft',
    tagline: 'End-to-end website development and business automation',
    description:
      'CodeWaft designs, develops and launches websites, then connects them to the tools a business already uses. The team builds custom n8n workflows and API integrations for tasks such as collecting leads, syncing data between apps and automating follow-ups or reporting.',
    role: 'Software Developer',
    tags: ['Website development', 'Workflow automation', 'n8n', 'API integrations'],
    icon: Code2,
    link: 'https://codewaft.com/',
  },
];
