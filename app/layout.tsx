import { AcrClient } from './acr-client';
import Script from 'next/script';
import './globals.css';
import './redesign.css';
import './portfolio-polish.css';
import '@fontsource/geist/400.css';
import '@fontsource/geist/600.css';
import '@fontsource/geist/700.css';
import './renew.css';
import PageMotion from './PageMotion';
import type { Metadata } from 'next';

import "./site-chrome-fixes.css";
import "./dec16-guide.css";

export const metadata: Metadata = {
  metadataBase: new URL('https://humanresourcesoutsourced.com'),
  title: {
    default: 'Human Resources Outsourced | HR admin support guides',
    template: '%s | Human Resources Outsourced',
  },
  description: 'Guides to outsourcing HR admin work, including onboarding, recruiting coordination, employee support, reporting, and approval boundaries.',
  openGraph: {
    title: 'Human Resources Outsourced',
    description: 'Practical guides for handing off HR admin work without handing off sensitive decisions.',
    url: 'https://humanresourcesoutsourced.com',
    siteName: 'Human Resources Outsourced',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<PageMotion/><AcrClient/><Script id="acr-tracker-config" strategy="beforeInteractive">{`window.ACR_TRACKER_CONFIG={siteId:'human-resources-outsourced',endpoint:'/ingest/track',debug:false,funnelSteps:[{path:'/contact-us',step:1,label:'Form Page',event:'funnel_form_page'},{path:'/contact',step:1,label:'Form Page',event:'funnel_form_page'},{path:'/thank-you',step:2,label:'Form Submitted',event:'funnel_form_submitted'},{path:'/thanks-whats-next',step:3,label:'Booking Confirmed',event:'funnel_booking_confirmed'}]};`}</Script><Script src="https://acrtracking.stealthagents.us/v1/tracker.js" strategy="afterInteractive"/>
  <Script
    id="databull-analytics"
    src="https://databull.stealthagents.us/js/script.js"
    data-website-id="dc_6p4n0dqtthq3w9"
    data-domain="humanresourcesoutsourced.com"
    strategy="afterInteractive"
  /></body></html>;
}
