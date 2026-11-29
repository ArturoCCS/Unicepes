import type { Social } from '../lib/social';

export interface Alumno {
  slug: string;
  name: string;
  semester: string;
  color: string;
  social?: Social;
}

export const alumnos: Alumno[] = [
  { slug: 'alumno-1', name: '', semester: '', color: '' },
  { slug: 'alumno-2', name: '', semester: '', color: '' },
  { slug: 'alumno-3', name: '', semester: '', color: '' },
  { slug: 'alumno-4', name: '', semester: '', color: '' },
  { slug: 'alumno-5', name: '', semester: '', color: '' },
  { slug: 'alumno-6', name: '', semester: '', color: '' },
];