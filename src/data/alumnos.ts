import type { Social } from '../lib/social';

export interface Alumno {
  slug: string;
  name: string;
  semester: string;
  color: string;
  social?: Social;
}

export const alumnos: Alumno[] = [
  {
    slug: 'alumno-1',
    name: 'Sofia Villeda',
    semester: '7',
    color: '',
    social: { network: 'instagram', handle: 'whois.villeda' },
  },
  {
    slug: 'alumno-2',
    name: 'Brenda Fernandez',
    semester: '7',
    color: '',
    social: { network: 'instagram', handle: 'lizzie_art005' },
  },
  {
    slug: 'alumno-3',
    name: 'Fernanda Ruiz',
    semester: '7',
    color: '',
    social: { network: 'instagram', handle: 'ferz.rf' },
  },
  {
    slug: 'alumno-4',
    name: 'Itzel Partida',
    semester: '7',
    color: '',
    social: { network: 'instagram', handle: 'itzel_af5394' },
  },
  {
    slug: 'alumno-5',
    name: 'Pablo Bautista',
    semester: '7',
    color: '',
    social: { network: 'instagram', handle: 'p.baupe' },
  },
  {
    slug: 'alumno-6',
    name: 'Axel Bernal',
    semester: '7',
    color: '',
    social: { network: 'instagram', handle: 'dramaboy_69' },
  },
];