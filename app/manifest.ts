import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Felich Portfolio',
    short_name: 'Felich',
    description: 'Software Engineer specializing in AI Engineering and FinTech solutions.',
    start_url: '/',
    display: 'standalone',
    background_color: '#EAF4CE',
    theme_color: '#EAF4CE',
    icons: [
      {
        src: '/icon',
        sizes: 'any',
        type: 'image/png',
      },
    ],
  };
}
