import { getPublicSettings } from "@/lib/api/settings.api";
import { storeContact } from "@/lib/store-contact";

import InfoPage from "../../_components/info-page";
import ContactMethods from "./contact-methods";

/* Contact us: the ways to reach us and the contact form, above the page text from the dashboard. */
export default async function ContactPage() {
  // Store settings (contacts and social links; the fallbacks when the dashboard is empty)
  const result = await getPublicSettings();
  const contact = storeContact(result.ok ? result.data : null);

  return <InfoPage pageKey="contact" before={<ContactMethods contact={contact} />} />;
}
