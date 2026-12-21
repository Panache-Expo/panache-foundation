import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CompetitionPaymentRedirect } from "@/components/registration/CompetitionPaymentRedirect";
import {
  expoCheckboxClasses,
  expoInputClasses,
  expoTextareaClasses,
} from "@/components/registration/ExpoPageShell";
import { ApplicationSteps } from "@/components/registration/ApplicationSteps";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSubmitCompetitionApplication } from "@/hooks/useSupabase";
import { useToast } from "@/hooks/use-toast";
import missPanacheBackdrop from "@/assets/MissPanache.jpeg";
import {
  buildCompetitionApplicationCode,
  competitionRegistrationLinks,
  getCompetitionPaymentSettings,
} from "@/lib/registration-links";

import { useEffect, useRef, useState } from "react";

const paymentConfig = competitionRegistrationLinks.missPanache;
const paymentSettings = getCompetitionPaymentSettings(paymentConfig);

const MissPanacheRegisterPage = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();
  const submitCompetitionApplication = useSubmitCompetitionApplication();
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [newsletterSubscription, setNewsletterSubscription] = useState(false);
  const [submittedApplicationCode, setSubmittedApplicationCode] = useState("");
  const [isFinalizingSubmission, setIsFinalizingSubmission] = useState(false);

  useEffect(() => {
    if (!submittedApplicationCode) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      window.location.assign(paymentSettings.postSubmitHref);
    }, paymentSettings.redirectDelayMs);

    return () => window.clearTimeout(timeoutId);
  }, [submittedApplicationCode]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!agreedToTerms) {
      toast({
        title: "Please agree to the terms and conditions",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData(e.currentTarget);
    const applicationCode = buildCompetitionApplicationCode(paymentConfig.codePrefix);
    const ageValue = formData.get("age") as string;
    const firstName = (formData.get("firstName") as string).trim();
    const lastName = (formData.get("lastName") as string).trim();
    const email = (formData.get("email") as string).trim();
    const phone = (formData.get("phone") as string).trim();
    const city = ((formData.get("city") as string) || "").trim() || null;
    const country = ((formData.get("country") as string) || "").trim() || null;
    const instagramHandle =
      ((formData.get("instagramHandle") as string) || "").trim() || null;
    const tiktokHandle = ((formData.get("tiktokHandle") as string) || "").trim() || null;
    const portfolioUrl = ((formData.get("portfolioUrl") as string) || "").trim() || null;
    const motivation = ((formData.get("motivation") as string) || "").trim() || null;
    const occupation = ((formData.get("occupation") as string) || "").trim() || null;
    const education = ((formData.get("education") as string) || "").trim() || null;
    const leadershipExperience =
      ((formData.get("leadershipExperience") as string) || "").trim() || null;
    const additionalDetails = ((formData.get("details") as string) || "").trim() || null;

    try {
      setIsFinalizingSubmission(true);

      await submitCompetitionApplication.mutateAsync({
        application_code: applicationCode,
        competition_slug: paymentConfig.competitionSlug,
        category: "Contestant",
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        city,
        country,
        instagram_handle: instagramHandle,
        tiktok_handle: tiktokHandle,
        portfolio_url: portfolioUrl,
        years_experience: null,
        motivation,
        payment_status: paymentSettings.paymentStatus,
        payment_platform: paymentSettings.paymentPlatform,
        review_status: "submitted",
        competitionTitle: paymentConfig.title,
        postSubmitHref: paymentSettings.postSubmitHref,
        notificationEmails: paymentSettings.notificationEmails,
        form_payload: {
          age: ageValue ? Number(ageValue) : null,
          occupation,
          education,
          leadership_experience: leadershipExperience,
          additional_details: additionalDetails,
          newsletter_subscription: newsletterSubscription,
          agreed_to_terms: agreedToTerms,
        },
      });

      formRef.current?.reset();
      setAgreedToTerms(false);
      setNewsletterSubscription(false);
      setSubmittedApplicationCode(applicationCode);

      toast({
        title: "Application saved",
        description: paymentSettings.successMessage,
      });
    } catch (error) {
      toast({
        title: "We could not save your application",
        description:
          error instanceof Error
            ? error.message
            : "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setIsFinalizingSubmission(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      <Header />

      <main className="programme programme-split !items-start">
        <div className="lg:sticky lg:top-28">
          <h1 className="review-title !text-[clamp(2.2rem,4.5vw,4.25rem)]" data-rise="">
            Mademoiselle Panache <em>application</em>
          </h1>
          <p className="programme-copy">
            Applicants must be 18 to 28. Prepare a public profile link and an example of your leadership or
            community work.
          </p>
          <img
            src={missPanacheBackdrop}
            alt=""
            className="hidden lg:block w-full h-56 object-cover object-[center_20%] rounded-2xl"
          />
          <p className="mt-6 text-base text-ink/75">
            <strong>After you submit</strong>
            <br />
            Keep your application code. You’ll continue on WhatsApp for updates while the team reviews your entry.
          </p>
        </div>
        {submittedApplicationCode ? (
          <CompetitionPaymentRedirect
            applicationCode={submittedApplicationCode}
            paymentHref={paymentSettings.postSubmitHref}
            title={paymentConfig.successTitle || "Miss Panache Application Received"}
            description={
              paymentConfig.successDescription ||
              "Your contestant application is now stored in the Panache registration system."
            }
            actionLabel={paymentSettings.ctaLabel}
            postSubmitCopy={paymentSettings.postSubmitCopy}
          />
        ) : (
          <ApplicationSteps
            formRef={formRef}
            titles={["About you", "Background", "Public profile and purpose"]}
            busy={submitCompetitionApplication.isPending || isFinalizingSubmission}
            onSubmit={handleSubmit}
          >
            <div>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <Label htmlFor="city" className="font-sans text-sm font-semibold text-ink">
                    City
                  </Label>
                  <Input id="city" name="city" className={expoInputClasses} placeholder="Buea" required />
                </div>
                <div>
                  <Label htmlFor="firstName" className="font-sans text-sm font-semibold text-ink">
                    First Name
                  </Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    className={expoInputClasses}
                    placeholder="Your first name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName" className="font-sans text-sm font-semibold text-ink">
                    Last Name
                  </Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    className={expoInputClasses}
                    placeholder="Your last name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="font-sans text-sm font-semibold text-ink">
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    className={expoInputClasses}
                    placeholder="your.email@example.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone" className="font-sans text-sm font-semibold text-ink">
                    WhatsApp Number
                  </Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    className={expoInputClasses}
                    placeholder="WhatsApp number e.g. +237 6XX XXX XXX"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="pb-5">
              <div className="mt-5 grid gap-6 md:grid-cols-3">
                <div>
                  <Label htmlFor="age" className="font-sans text-sm font-semibold text-ink">
                    Age
                  </Label>
                  <Input
                    id="age"
                    name="age"
                    type="number"
                    min="18"
                    max="28"
                    className={expoInputClasses}
                    placeholder="18-28"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="country" className="font-sans text-sm font-semibold text-ink">
                    Country
                  </Label>
                  <Input
                    id="country"
                    name="country"
                    className={expoInputClasses}
                    placeholder="Cameroon"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="occupation" className="font-sans text-sm font-semibold text-ink">
                    Occupation
                  </Label>
                  <Input
                    id="occupation"
                    name="occupation"
                    className={expoInputClasses}
                    placeholder="Student, entrepreneur, model..."
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="education" className="font-sans text-sm font-semibold text-ink">
                    Education / Current Schooling
                  </Label>
                  <Input
                    id="education"
                    name="education"
                    className={expoInputClasses}
                    placeholder="University, college, professional training..."
                  />
                </div>
              </div>
            </div>

            <>
              <div className="pb-5">
                <div className="mt-5 grid gap-6 md:grid-cols-2">
                  <div>
                    <Label htmlFor="instagramHandle" className="font-sans text-sm font-semibold text-ink">
                      Instagram Handle
                    </Label>
                    <Input
                      id="instagramHandle"
                      name="instagramHandle"
                      className={expoInputClasses}
                      placeholder="@yourhandle"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tiktokHandle" className="font-sans text-sm font-semibold text-ink">
                      TikTok Handle
                    </Label>
                    <Input
                      id="tiktokHandle"
                      name="tiktokHandle"
                      className={expoInputClasses}
                      placeholder="@yourhandle"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="portfolioUrl" className="font-sans text-sm font-semibold text-ink">
                      Portfolio / Public Profile Link
                    </Label>
                    <Input
                      id="portfolioUrl"
                      name="portfolioUrl"
                      type="url"
                      className={expoInputClasses}
                      placeholder="https://instagram.com/..., Linktree, or portfolio page"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="leadershipExperience" className="font-sans text-sm font-semibold text-ink">
                      Leadership / Community Experience
                    </Label>
                    <Textarea
                      id="leadershipExperience"
                      name="leadershipExperience"
                      className={expoTextareaClasses}
                      rows={4}
                      placeholder="Tell us about any leadership roles, volunteering, advocacy, or community work you have done."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="motivation" className="font-sans text-sm font-semibold text-ink">
                      Why do you want to be Miss Panache Expo?
                    </Label>
                    <Textarea
                      id="motivation"
                      name="motivation"
                      className={expoTextareaClasses}
                      placeholder="Tell us why you want to compete and what kind of ambassador you would be."
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="details" className="font-sans text-sm font-semibold text-ink">
                      Additional Details
                    </Label>
                    <Textarea
                      id="details"
                      name="details"
                      className={expoTextareaClasses}
                      rows={4}
                      placeholder="Anything else the Panache team should know during application review."
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t border-black/8 pt-5">
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="terms"
                    className={expoCheckboxClasses}
                    checked={agreedToTerms}
                    onCheckedChange={(checked) => setAgreedToTerms(checked === true)}
                  />
                  <Label htmlFor="terms" className="font-sans text-sm leading-6 text-ink/72">
                    I confirm that my information is accurate and understand that registration continues on
                    WhatsApp.
                  </Label>
                </div>

                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="newsletter"
                    className={expoCheckboxClasses}
                    checked={newsletterSubscription}
                    onCheckedChange={(checked) => setNewsletterSubscription(checked === true)}
                  />
                  <Label htmlFor="newsletter" className="font-sans text-sm leading-6 text-ink/72">
                    Keep me updated about Miss Panache Expo announcements and contestant information.
                  </Label>
                </div>
              </div>
            </>
          </ApplicationSteps>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MissPanacheRegisterPage;
