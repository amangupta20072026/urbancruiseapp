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

const STEP_IMAGE_ENQUIRY = require('@assets/images/how-it-works-1-enquiry.png');
const STEP_IMAGE_SELECT = require('@assets/images/how-it-works-2-select-vehicle.png');
const STEP_IMAGE_BOOK = require('@assets/images/how-it-works-3-book-vehicle.png');
/** The three step illustrations are 1302 × 1208. */
const STEP_IMAGE_ASPECT_RATIO = 1302 / 1208;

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
      title: 'Enquiry',
      text: 'Share your Travel Plan with us through Call, Email, WhatsApp, Request a Quote.',
      image: STEP_IMAGE_ENQUIRY,
      aspectRatio: STEP_IMAGE_ASPECT_RATIO,
    },
    {
      title: 'Select Vehicle',
      text: 'Our Team will provide Best Suitable Vehicle Options with Best Value Pricing.',
      image: STEP_IMAGE_SELECT,
      aspectRatio: STEP_IMAGE_ASPECT_RATIO,
    },
    {
      title: 'Book Vehicle & Enjoy Your Trip',
      text: 'Book our Economy to Royal Quality Vehicles on Rent & Enjoy a memorable journey.',
      image: STEP_IMAGE_BOOK,
      aspectRatio: STEP_IMAGE_ASPECT_RATIO,
    },
  ],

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
  },

  social: {
    title: 'Stay connected',
    subtitle: 'Follow us for offers, updates and travel inspiration.',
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
