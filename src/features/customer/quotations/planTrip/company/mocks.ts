/**
 * ------------------------------------------------------------------
 * MOCK_COMPANY_PROFILE — dummy data for the Plan a Trip company page
 * ------------------------------------------------------------------
 * Content taken from the company's own brochure images in the app
 * (why_choose_us.png, Pan-India Service.png, vehicle page.png) and
 * the Rate Quote document. Numbers confirmed by the product owner
 * (29 Nov 2026): 4000+ Google reviews, 21 cities, 500+ companies.
 * Office addresses, phones and emails from the company letterhead and
 * website, confirmed by the product owner (1 Dec 2026): Mumbai is the
 * head office; Delhi PIN is 201010.
 *
 * Replace with the backend response when GET /config/company-profile
 * exists (see useCompanyProfile). Keep the shape in types.ts.
 * ------------------------------------------------------------------ */
import type { CompanyProfile } from './types';

const CLIENT_LOGO_LANE_1 = require('@assets/images/trusted-companies-lane-1.png');
const CLIENT_LOGO_LANE_2 = require('@assets/images/trusted-companies-lane-2.png');
/** Both lane images are 1252 × 100. */
const CLIENT_LOGO_LANE_ASPECT_RATIO = 1252 / 100;

export const MOCK_COMPANY_PROFILE: CompanyProfile = {
  header: {
    title: 'Plan a Trip',
    subtitle: 'Discover. Travel. Experience.',
  },

  slides: [
    {
      id: 'preferred',
      tag: "India's most preferred",
      title: 'Cars to luxury buses, for every trip',
      text: 'Pick the right ride for your group',
      value: '12',
      unit: 'vehicle types',
      icon: 'bus',
      tone: 'green',
      showCta: true,
    },
    {
      id: 'cities',
      tag: 'Pan-India',
      title: "We're where you travel",
      text: 'Delhi, Mumbai, Bengaluru and more',
      value: '21',
      unit: 'cities',
      icon: 'city',
      tone: 'blue',
      showCta: true,
    },
    {
      id: 'companies',
      tag: 'Trusted by businesses',
      title: 'Corporate travel, sorted',
      text: 'Staff travel, events and team trips',
      value: '500+',
      unit: 'companies',
      icon: 'company',
      tone: 'orange',
      showCta: true,
    },
    {
      id: 'reviews',
      tag: 'Loved by travellers',
      title: 'Rated by real travellers',
      text: 'See why families choose us',
      value: '4000+',
      unit: 'Google reviews',
      icon: 'star',
      tone: 'amber',
      showCta: true,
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
    lead: 'Pan-India in',
    subtitle: 'Book your trip from any of these cities.',
    names: [
      'Delhi',
      'Noida',
      'Gurugram',
      'Jaipur',
      'Chandigarh',
      'Ghaziabad',
      'Mumbai',
      'Bengaluru',
      'Hyderabad',
      'Pune',
      'Kolkata',
      'Ahmedabad',
      'Thane',
      'Dehradun',
      'Agra',
      'Lucknow',
      'Varanasi',
      'Indore',
      'Goa',
      'Chennai',
      'Kochi',
    ],
    highlighted: ['Delhi'],
  },

  social: {
    title: 'Loved by travellers',
    items: [
      {
        platform: 'google',
        name: 'Google',
        value: '4000+',
        label: 'Reviews',
        url: 'https://urbancruise.in/',
      },
      {
        platform: 'facebook',
        name: 'Facebook',
        value: '10K+',
        label: 'Followers',
        url: 'https://www.facebook.com/UrbanCruiseIndia/',
      },
      {
        platform: 'instagram',
        name: 'Instagram',
        value: '2000+',
        label: 'Followers',
        url: 'https://www.instagram.com/urbancruiseindia/',
      },
      {
        platform: 'linkedin',
        name: 'LinkedIn',
        value: '1000+',
        label: 'Followers',
        // Public company page (not the /admin/dashboard/ link, which
        // only page admins can open).
        url: 'https://www.linkedin.com/company/67282777/',
      },
      {
        platform: 'youtube',
        name: 'YouTube',
        value: '1000+',
        label: 'Subscribers',
        url: 'https://www.youtube.com/@urbancruise7406',
      },
    ],
  },

  offices: {
    title: 'Our offices',
    subtitle: 'Visit us or reach the team near you',
    items: [
      {
        id: 'delhi',
        city: 'Delhi NCR',
        area: 'Vaishali, Ghaziabad',
        address:
          '3rd Floor, Mahalaxmi Plaza, Sector 3, Vaishali, Ghaziabad, UP 201010',
        isHeadOffice: false,
        phones: ['+91 93240 48224'],
        email: 'delhi@urbancruise.in',
        website: 'https://www.urbancruise.in/delhi',
        mapQuery:
          'Mahalaxmi Plaza, Sector 3, Vaishali, Ghaziabad, Uttar Pradesh 201010',
        tone: 'green',
      },
      {
        id: 'mumbai',
        city: 'Mumbai',
        area: 'Kandivali East',
        address:
          'B-203, Laxmi Sadan, Thakur Village, Kandivali East, Mumbai 400101',
        isHeadOffice: true,
        phones: ['+91 83696 81231', '+91 89289 46056'],
        email: 'booking@urbancruise.in',
        website: 'https://www.urbancruise.in/mumbai',
        mapQuery:
          'Laxmi Sadan, Thakur Village, Kandivali East, Mumbai, Maharashtra 400101',
        tone: 'amber',
      },
    ],
  },

  clients: {
    headline: 'Trusted by 500+ companies in India',
    logoLanes: [
      {
        id: 'lane-1',
        image: CLIENT_LOGO_LANE_1,
        aspectRatio: CLIENT_LOGO_LANE_ASPECT_RATIO,
      },
      {
        id: 'lane-2',
        image: CLIENT_LOGO_LANE_2,
        aspectRatio: CLIENT_LOGO_LANE_ASPECT_RATIO,
      },
    ],
  },
};
