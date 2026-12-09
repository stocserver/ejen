import { getDictionary, type Locale } from "@/i18n";
import { offices } from "@/data/offices";

/** Pre-filled inquiry email to the Vietnam office, copying Taiwan; subject/body in the visitor's language. */
export function inquiryMailto(locale: Locale): string {
  const { inquirySubject, inquiryBody } = getDictionary(locale).contact;
  const [to, cc] = ["vietnam", "taiwan"].map((id) => offices.find((o) => o.id === id)!.email);
  return (
    `mailto:${to}?cc=${cc}` +
    `&subject=${encodeURIComponent(inquirySubject)}` +
    `&body=${encodeURIComponent(inquiryBody)}`
  );
}
