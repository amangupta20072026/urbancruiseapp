/**
 * ------------------------------------------------------------------
 * MOCK_COMPANY_PROFILE — dummy data for the Plan a Trip company page
 * ------------------------------------------------------------------
 * Content taken from the company's own brochure images in the app
 * (why_choose_us.png, Pan-India Service.png, vehicle page.png) and
 * the Rate Quote document. Numbers confirmed by the product owner
 * (29 Nov 2026): 4000+ Google reviews, 21 cities, 500+ companies.
 *
 * Replace with the backend response when GET /config/company-profile
 * exists (see useCompanyProfile). Keep the shape in types.ts.
 * ------------------------------------------------------------------ */
import type { CompanyProfile } from './types';

const BRAND_PICTURE = require('@assets/images/usetext.jpeg');
const CLIENT_LOGOS = require('@assets/images/trusted-companies.png');

export const MOCK_COMPANY_PROFILE: CompanyProfile = {
  header: {
    brandName: 'Urban Cruise',
    tagline: 'हर सफ़र है खास',
    title: 'Plan a Trip',
    subtitle: 'Discover. Travel. Experience.',
  },

  slides: [
    {
      id: 'preferred',
      badge: "India's most preferred",
      title: 'Vehicle rental company for every journey',
      text: 'Cars, vans and buses across India',
      image: BRAND_PICTURE,
      icon: 'bus',
      tone: 'orange',
      showCta: true,
    },
    {
      id: 'cities',
      badge: 'Pan-India',
      title: 'Now in 21 cities',
      text: "From Delhi to Kochi, we're where you travel",
      image: null,
      icon: 'city',
      tone: 'blue',
      showCta: true,
    },
    {
      id: 'companies',
      badge: 'Trusted',
      title: '500+ companies travel with us',
      text: 'Corporate trips, events and staff travel',
      image: null,
      icon: 'company',
      tone: 'green',
      showCta: true,
    },
  ],

  stats: [
    { value: '4000+', label: 'Google reviews', icon: 'star', tone: 'amber' },
    { value: '21', label: 'Cities', icon: 'city', tone: 'blue' },
    {
      value: '500+',
      label: 'Corporate clients',
      icon: 'company',
      tone: 'green',
    },
  ],

  steps: [
    {
      title: 'Plan your trip',
      text: 'Where, when, how many',
      icon: 'plan',
      tone: 'green',
    },
    {
      title: 'Expert calls you',
      text: 'Best options and quote',
      icon: 'call',
      tone: 'orange',
    },
    {
      title: 'Enjoy your journey',
      text: 'Pay advance and travel',
      icon: 'celebrate',
      tone: 'blue',
    },
  ],

  fleet: {
    title: 'Our fleet',
    subtitle: 'From cars to luxury buses, perfect for every journey.',
    featured: [
      { label: 'Cars', icon: 'car' },
      { label: 'SUVs', icon: 'suv' },
      { label: 'Luxury', icon: 'luxury' },
      { label: 'Traveller', icon: 'traveller' },
      { label: 'Mini Bus', icon: 'minibus' },
      { label: 'Buses', icon: 'bus' },
    ],
    groups: [
      {
        id: 'cars',
        title: 'Cars',
        icon: 'car',
        types: ['Car', 'SUV', 'Luxury Car', 'Luxury SUV'],
      },
      {
        id: 'vans',
        title: 'Vans',
        icon: 'van',
        types: ['Luxury Van', 'Tempo Traveller', 'Force Urbania', 'Mini Bus'],
      },
      {
        id: 'buses',
        title: 'Buses',
        icon: 'bus',
        types: [
          'Luxury Bus',
          'Semi-Sleeper Bus',
          'Sleeper Bus',
          'Bus with Washroom',
        ],
      },
    ],
  },

  features: {
    title: 'Why Urban Cruise',
    items: [
      {
        title: 'Well-maintained vehicles',
        text: 'Clean, comfortable, safe',
        icon: 'vehicle',
        tone: 'green',
      },
      {
        title: '24/7 customer support',
        text: 'Always there to assist you',
        icon: 'support',
        tone: 'orange',
      },
      {
        title: 'Transparent pricing',
        text: 'No hidden charges',
        icon: 'pricing',
        tone: 'blue',
      },
      {
        title: 'Experienced drivers',
        text: 'Trained and courteous',
        icon: 'driver',
        tone: 'purple',
      },
      {
        title: 'Deep cleaning and hygiene',
        text: 'Clean rides, healthy journeys',
        icon: 'cleaning',
        tone: 'green',
      },
      {
        title: 'No last-minute cancellation',
        text: 'On-time service, every time',
        icon: 'no_cancel',
        tone: 'amber',
      },
    ],
  },

  cities: {
    title: 'Pan-India in 21 cities',
    subtitle: 'Book your trip from any of these cities.',
    names: [
      'Delhi',
      'Mumbai',
      'Bengaluru',
      'Jaipur',
      'Pune',
      'Noida',
      'Gurugram',
      'Ghaziabad',
      'Dehradun',
      'Chandigarh',
      'Agra',
      'Lucknow',
      'Varanasi',
      'Thane',
      'Ahmedabad',
      'Indore',
      'Goa',
      'Hyderabad',
      'Chennai',
      'Kochi',
      'Kolkata',
    ],
  },

  social: {
    title: 'Loved by travellers',
    items: [
      { platform: 'google', name: 'Google', value: '4000+', label: 'Reviews' },
      {
        platform: 'facebook',
        name: 'Facebook',
        value: '10K+',
        label: 'Followers',
      },
      {
        platform: 'instagram',
        name: 'Instagram',
        value: '2000+',
        label: 'Followers',
      },
      {
        platform: 'linkedin',
        name: 'LinkedIn',
        value: '1000+',
        label: 'Followers',
      },
      {
        platform: 'youtube',
        name: 'YouTube',
        value: '1000+',
        label: 'Subscribers',
      },
    ],
  },

  clients: {
    headline: 'Trusted by 500+ companies in India',
    logosImage: CLIENT_LOGOS,
    // trusted-companies.png is 1200 × 227.
    logosAspectRatio: 1200 / 227,
  },
};
