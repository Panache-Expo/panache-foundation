import { Panache360VoteCountVisibilityControl } from "@/components/admin/Panache360VoteCountVisibilityControl";
import { EmailRankingsButton } from "@/components/admin/EmailRankingsButton";
import { Nominations } from "@/components/admin/Nominations";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CYESVotingDashboard } from "@/components/admin/CYESVotingDashboard";
import { Panache360VotingDashboard } from "@/components/admin/Panache360VotingDashboard";
import { PanacheDorVotingDashboard } from "@/components/admin/PanacheDorVotingDashboard";
import { MissPanacheVotingDashboard } from "@/components/admin/MissPanacheVotingDashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { CompetitionApplication } from "@/integrations/supabase/services";
import { useToast } from "@/hooks/use-toast";
import {
  clearStoredDashboardAccessKey,
  fetchDashboardApplications,
  updateDashboardApplication,
} from "@/lib/dashboard-admin";
import { competitionRegistrationLinks } from "@/lib/registration-links";
import { format } from "date-fns";
import {
  CheckCircle2,
  CreditCard,
  Eye,
  LayoutGrid,
  Loader2,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const competitionTabs = [
  {slug:"ciyes-2027-stands",title:"CIYES 2027 Exhibition stands",shortTitle:"CIYES stands"},
  {slug:"ciyes-2027-pitch",title:"CIYES 2027 Business pitch",shortTitle:"Pitch 2027"},
  {slug:"ciyes-2027-workshop",title:"CIYES 2027 Workshop facilitators",shortTitle:"Facilitators"},
  {slug:"ciyes-2027-ambassadors",title:"CIYES 2027 Ambassadors",shortTitle:"Ambassadors"},
  {slug:"ciyes-2027-volunteers",title:"CIYES 2027 Volunteers",shortTitle:"Volunteers"},
  {
    slug: competitionRegistrationLinks.cyesSummit.competitionSlug,
    title: competitionRegistrationLinks.cyesSummit.title,
    shortTitle: "CYES Summit",
  },
  {
    slug: competitionRegistrationLinks.cyesPitch.competitionSlug,
    title: competitionRegistrationLinks.cyesPitch.title,
    shortTitle: "CYES Pitch",
  },
  {
    slug: competitionRegistrationLinks.exhibitionStands.competitionSlug,
    title: competitionRegistrationLinks.exhibitionStands.title,
    shortTitle: "Expo stands",
  },
  {
    slug: competitionRegistrationLinks.panache360.competitionSlug,
    title: competitionRegistrationLinks.panache360.title,
    shortTitle: "Panache 360",
  },
  {
    slug: competitionRegistrationLinks.fashionNight.competitionSlug,
    title: competitionRegistrationLinks.fashionNight.title,
    shortTitle: "Fashion Night",
  },
  {
    slug: competitionRegistrationLinks.missPanache.competitionSlug,
    title: competitionRegistrationLinks.missPanache.title,
    shortTitle: "Miss Panache",
  },
] as const;

const paymentStatusOptions = [
  { value: "pending", label: "Pending payment" },
  { value: "paid", label: "Paid" },
  { value: "payment_failed", label: "Payment failed" },
] as const;

const reviewStatusOptions = [
  { value: "submitted", label: "Submitted" },
  { value: "contacted", label: "Contacted" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "rejected", label: "Rejected" },
] as const;

const getCompetitionTitle = (competitionSlug: string) =>
  competitionTabs.find((competition) => competition.slug === competitionSlug)?.title ||
  competitionSlug;

const getBadgeVariant = (status: string) => {
  if (status === "paid") {
    return "default";
  }

  if (status === "payment_failed" || status === "rejected") {
    return "destructive";
  }

  return "secondary";
};

const formatStatusLabel = (value: string) =>
  value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const formatJsonKeyLabel = (value: string) =>
  value.replace(/([a-z])([A-Z])/g, "$1_$2")
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const getReceipt = (application: CompetitionApplication) => {
  const payload = application.form_payload;
  return application.competition_slug === "ciyes-2027-stands" && isRecord(payload) && typeof payload.receipt === "string"
    ? payload.receipt : application.application_code;
};

const getBusinessName = (application: CompetitionApplication) => {
  if (!isRecord(application.form_payload)) {
    return "";
  }

  const businessName = application.form_payload.business_name;
  return typeof businessName === "string" ? businessName : "";
};

const getApplicantName = (application: CompetitionApplication) => {
  if (
    application.competition_slug ===
    competitionRegistrationLinks.exhibitionStands.competitionSlug
  ) {
    return application.first_name || "Unnamed exhibitor";
  }

  return [application.first_name, application.last_name].filter(Boolean).join(" ");
};

const ParticipantsDashboardPage = () => {
  const { toast } = useToast();
  const session = useRef(0);
  const [accessKeyInput, setAccessKeyInput] = useState("");
  const [dashboardAccessKey, setDashboardAccessKey] = useState("");
  const [applications, setApplications] = useState<CompetitionApplication[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedCompetition, setSelectedCompetition] = useState(
    competitionRegistrationLinks.panache360.competitionSlug
  );
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedApplication, setSelectedApplication] =
    useState<CompetitionApplication | null>(null);
  const [paymentStatusDraft, setPaymentStatusDraft] = useState("pending");
  const [paymentReferenceDraft, setPaymentReferenceDraft] = useState("");
  const [paymentAmountDraft, setPaymentAmountDraft] = useState("");
  const [reviewStatusDraft, setReviewStatusDraft] = useState("submitted");
  const [reviewNotesDraft, setReviewNotesDraft] = useState("");

  const loadApplications = async (accessKey: string) => {
    if (!accessKey) {
      return false;
    }

    const activeSession = session.current;
    setIsLoading(true);

    try {
      const nextApplications = await fetchDashboardApplications(accessKey);
      if (session.current !== activeSession) return false;
      setApplications(nextApplications);
      return true;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not load dashboard applications.";

      if (message.toLowerCase().includes("access code")) {
        handleLogout();
      }

      toast({
        title: "Dashboard unavailable",
        description: message,
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { clearStoredDashboardAccessKey(); }, []);

  useEffect(() => {
    if (!dashboardAccessKey) return;
    let timer: number;
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(handleLogout, 15 * 60_000);
    };
    reset();
    window.addEventListener("pointerdown", reset);
    window.addEventListener("keydown", reset);
    window.addEventListener("pagehide", handleLogout);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("keydown", reset);
      window.removeEventListener("pagehide", handleLogout);
    };
  }, [dashboardAccessKey]);

  useEffect(() => {
    setCategoryFilter("all");
    setPaymentFilter("all");
  }, [selectedCompetition]);

  const volunteers = selectedCompetition === "ciyes-2027-volunteers";
  const freeProgramme = ["ciyes-2027-volunteers", "ciyes-2027-ambassadors", "ciyes-2027-workshop"].includes(selectedCompetition);
  const selectedCompetitionApplications = applications.filter(
    (application) => application.competition_slug === selectedCompetition
  );

  const groupsFor = (application: CompetitionApplication): string[] => {
    const payload = application.form_payload;
    if (volunteers && isRecord(payload) && Array.isArray(payload.skills)) return payload.skills.filter((skill): skill is string => typeof skill === "string");
    return [application.category || "Unspecified"];
  };

  const categoryCounts = selectedCompetitionApplications.reduce<Record<string, number>>(
    (accumulator, application) => {
      for (const group of groupsFor(application)) {
        accumulator[group] = (accumulator[group] || 0) + 1;
      }
      return accumulator;
    },
    {}
  );

  const visibleApplications = selectedCompetitionApplications.filter((application) => {
    const matchesPayment =
      paymentFilter === "all" || application.payment_status === paymentFilter;
    const matchesCategory =
      categoryFilter === "all" ||
      groupsFor(application).includes(categoryFilter);
    const haystack = [
      getReceipt(application),
      application.payment_reference,
      application.first_name,
      application.last_name,
      getBusinessName(application),
      application.email,
      application.phone,
      application.category || "",
      application.city || "",
    ]
      .join(" ")
      .toLowerCase();
    const matchesSearch = haystack.includes(searchQuery.trim().toLowerCase());

    return matchesPayment && matchesCategory && matchesSearch;
  });

  const totalForCompetition = selectedCompetitionApplications.length;
  const paidForCompetition = selectedCompetitionApplications.filter(
    (application) => application.payment_status === "paid"
  ).length;
  const pendingForCompetition = selectedCompetitionApplications.filter(
    (application) => application.payment_status === "pending"
  ).length;

  const payloadEntries = isRecord(selectedApplication?.form_payload)
    ? Object.entries(selectedApplication.form_payload)
    : [];

  const openApplication = (application: CompetitionApplication) => {
    setSelectedApplication(application);
    setPaymentStatusDraft(application.payment_status);
    setPaymentReferenceDraft(application.payment_reference || "");
    setPaymentAmountDraft(
      application.payment_amount === null ? "" : String(application.payment_amount)
    );
    setReviewStatusDraft(application.review_status);
    setReviewNotesDraft(application.review_notes || "");
  };

  const handleUnlockDashboard = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!accessKeyInput.trim()) {
      toast({
        title: "Access code required",
        description: "Enter the dashboard access code before continuing.",
        variant: "destructive",
      });
      return;
    }

    setIsUnlocking(true);

    try {
      const didLoad = await loadApplications(accessKeyInput.trim());

      if (!didLoad) {
        return;
      }

      setAccessKeyInput("");
      setDashboardAccessKey(accessKeyInput.trim());
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleLogout = () => {
    session.current++;
    setSearchQuery("");
    setReviewNotesDraft("");
    setPaymentReferenceDraft("");
    setPaymentAmountDraft("");
    clearStoredDashboardAccessKey();
    setDashboardAccessKey("");
    setAccessKeyInput("");
    setApplications([]);
    setSelectedApplication(null);
  };

  const [checkingStand, setCheckingStand] = useState(false);
  const checkStand = async (application: CompetitionApplication) => {
    const activeSession = session.current;
    setCheckingStand(true);
    try {
      const response = await fetch("/api/ciyes-stands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({action: "verify", id: application.application_code.slice("CIYES27-stands-".length)}),
      });
      if (!response.ok) throw Error();
      const {status} = await response.json();
      if (activeSession !== session.current) return;
      toast({title: status === "review" ? "Check the payment details with CamPay" : "CamPay · " + formatStatusLabel(status)});
      await loadApplications(dashboardAccessKey);
    } catch {
      if (activeSession === session.current) toast({title: "Could not confirm payment", variant: "destructive"});
    } finally {
      setCheckingStand(false);
    }
  };

  const handleSaveApplication = async () => {
    if (!selectedApplication || !dashboardAccessKey) {
      return;
    }

    const activeSession = session.current;
    setIsSaving(true);

    try {
      const updatedApplication = await updateDashboardApplication(
        dashboardAccessKey,
        selectedApplication.id,
        {
          ...(!selectedApplication.competition_slug.startsWith("ciyes-2027-") && {
            payment_status: paymentStatusDraft,
            payment_reference: paymentReferenceDraft || null,
            payment_amount: paymentAmountDraft ? Number(paymentAmountDraft) : null,
          }),
          review_status: reviewStatusDraft,
          review_notes: reviewNotesDraft || null,
        }
      );

      if (session.current !== activeSession) return;
      setApplications((currentApplications) =>
        currentApplications.map((application) =>
          application.id === updatedApplication.id ? updatedApplication : application
        )
      );
      setSelectedApplication(updatedApplication);

      toast({
        title: "Participant updated",
        description: "Your changes were saved.",
      });
    } catch (error) {
      toast({
        title: "Could not save changes",
        description:
          error instanceof Error
            ? error.message
            : "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickMarkPaid = async (application: CompetitionApplication) => {
    const activeSession = session.current;
    if (!dashboardAccessKey) {
      return;
    }

    try {
      const updatedApplication = await updateDashboardApplication(
        dashboardAccessKey,
        application.id,
        {
          payment_status: application.payment_status === "paid" ? "pending" : "paid",
        }
      );

      if (session.current !== activeSession) return;
      setApplications((currentApplications) =>
        currentApplications.map((currentApplication) =>
          currentApplication.id === updatedApplication.id
            ? updatedApplication
            : currentApplication
        )
      );

      toast({
        title:
          updatedApplication.payment_status === "paid"
            ? "Marked as paid"
            : "Moved back to pending",
        description: `${getApplicantName(updatedApplication)} has been updated.`,
      });
    } catch (error) {
      toast({
        title: "Could not update payment status",
        description:
          error instanceof Error
            ? error.message
            : "Please try again in a moment.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {!dashboardAccessKey && <Header />}

      <main className={dashboardAccessKey ? "px-6 py-12" : "programme-hero"}>
        {!dashboardAccessKey ? (
          <>
            <div>
              <h1 className="review-title">
                Participant <em>dashboard</em>
              </h1>
              <p className="programme-copy">
                Staff access only. The dashboard locks after 15 minutes of inactivity.
              </p>
            </div>
            <Card className="pt-6">
              <CardContent>
                <form className="space-y-4" onSubmit={handleUnlockDashboard}>
                  <div>
                    <Label htmlFor="dashboardAccessCode">Dashboard access code</Label>
                    <Input
                      id="dashboardAccessCode"
                      type="password"
                      className="mt-2"
                      value={accessKeyInput}
                      onChange={(event) => setAccessKeyInput(event.target.value)}
                      autoComplete="off"
                      placeholder="Enter access code"
                    />
                  </div>
                  <Button type="submit" disabled={isUnlocking}>
                    {isUnlocking ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Unlocking...
                      </>
                    ) : (
                      "Open dashboard"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </>
        ) : (
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <h1 className="text-3xl font-medium">Participant dashboard</h1>
              <div className="flex flex-wrap items-center gap-3 [&>div]:static [&>div]:p-0 [&>div]:border-0 [&>div]:shadow-none">
                <Panache360VoteCountVisibilityControl accessKey={dashboardAccessKey} />
                <EmailRankingsButton accessKey={dashboardAccessKey} />
                <Button
                  variant="outline"
                  onClick={() => void loadApplications(dashboardAccessKey)}
                  disabled={isLoading}
                >
                  <RefreshCw
                    className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
                  />
                  Refresh
                </Button>
                <Button variant="outline" onClick={handleLogout}>
                  Lock Dashboard
                </Button>
              </div>
            </div>

            <Tabs defaultValue="applications" className="space-y-6">
              <TabsList className="h-auto flex-wrap justify-start gap-2 bg-transparent p-0">
                <TabsTrigger
                  value="applications"
                  className="rounded-full border border-border/60 bg-card px-4 py-2 data-[state=active]:border-primary data-[state=active]:text-primary"
                >
                  Applications
                </TabsTrigger>
                <TabsTrigger value="ciyes-nominations" className="rounded-full border px-4 py-2">CIYES 2027 nominations</TabsTrigger>
                <TabsTrigger
                  value="cyes-voting"
                  className="rounded-full border border-border/60 bg-card px-4 py-2 data-[state=active]:border-primary data-[state=active]:text-primary"
                >
                  CYES Voting
                </TabsTrigger>
                <TabsTrigger
                  value="panache-360-voting"
                  className="rounded-full border border-border/60 bg-card px-4 py-2 data-[state=active]:border-primary data-[state=active]:text-primary"
                >
                  Panache 360 Voting
                </TabsTrigger>
                <TabsTrigger
                  value="panache-dor-voting"
                  className="rounded-full border border-border/60 bg-card px-4 py-2 data-[state=active]:border-primary data-[state=active]:text-primary"
                >
                  Panache D&apos;or Voting
                </TabsTrigger>
                <TabsTrigger
                  value="miss-panache-voting"
                  className="rounded-full border border-border/60 bg-card px-4 py-2 data-[state=active]:border-primary data-[state=active]:text-primary"
                >
                  Miss Panache Voting
                </TabsTrigger>
              </TabsList>

              <TabsContent value="applications" className="space-y-6">
                <div className="flex flex-wrap gap-3">
                  <Card className="min-w-[180px] border-border/60 shadow-soft">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        <Users className="w-5 h-5 text-rose-gold" />
                        <div>
                          <p className="text-sm text-muted-foreground">Applicants</p>
                          <p className="text-2xl font-semibold text-primary">
                            {totalForCompetition}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="min-w-[180px] border-border/60 shadow-soft">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        <div>
                          <p className="text-sm text-muted-foreground">{freeProgramme ? "Shortlisted" : "Paid"}</p>
                          <p className="text-2xl font-semibold text-primary">
                            {freeProgramme ? selectedCompetitionApplications.filter(row => row.review_status === "shortlisted").length : paidForCompetition}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="min-w-[180px] border-border/60 shadow-soft">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-5 h-5 text-amber-600" />
                        <div>
                          <p className="text-sm text-muted-foreground">{freeProgramme ? "Awaiting review" : "Pending"}</p>
                          <p className="text-2xl font-semibold text-primary">
                            {freeProgramme ? selectedCompetitionApplications.filter(row => row.review_status === "submitted").length : pendingForCompetition}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="min-w-[180px] border-border/60 shadow-soft">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        <LayoutGrid className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-sm text-muted-foreground">{volunteers ? "Skills" : "Categories"}</p>
                          <p className="text-2xl font-semibold text-primary">
                            {Object.keys(categoryCounts).length}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Tabs
                  value={selectedCompetition}
                  onValueChange={setSelectedCompetition}
                  className="space-y-6"
                >
                  <TabsList className="h-auto flex-wrap justify-start gap-2 bg-transparent p-0">
                {competitionTabs.map((competition) => (
                  <TabsTrigger
                    key={competition.slug}
                    value={competition.slug}
                    className="rounded-full border border-border/60 bg-card px-4 py-2 data-[state=active]:border-primary data-[state=active]:text-primary"
                  >
                    {competition.shortTitle}
                  </TabsTrigger>
                ))}
                  </TabsList>

                  {competitionTabs.map((competition) => (
                <TabsContent
                  key={competition.slug}
                  value={competition.slug}
                  className="space-y-6"
                >
                  <Card className="border-border/60 shadow-soft">
                    <CardHeader>
                      <CardTitle className="font-display text-2xl text-primary">
                        {competition.title}
                      </CardTitle>
                      <CardDescription>
                        {volunteers ? "Volunteers can offer more than one skill." : "Category overview for " + competition.shortTitle + "."}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {Object.entries(categoryCounts).length ? (
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                          {Object.entries(categoryCounts)
                            .sort(([, leftCount], [, rightCount]) => rightCount - leftCount)
                            .map(([category, count]) => {
                              const paidCount = selectedCompetitionApplications.filter(
                                (application) =>
                                  (application.category || "Unspecified") === category &&
                                  application.payment_status === "paid"
                              ).length;

                              return (
                                <div
                                  key={category}
                                  className="rounded-2xl border border-border/60 bg-muted/20 p-4"
                                >
                                  <p className="text-xs uppercase tracking-[0.24em] text-rose-gold mb-2">
                                    {volunteers ? "Skill" : "Category"}
                                  </p>
                                  <h3 className="font-semibold text-primary mb-2">{category}</h3>
                                  <p className="text-3xl font-bold text-primary">{count}</p>
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {freeProgramme ? "Applications" : paidCount + " paid"}
                                  </p>
                                </div>
                              );
                            })}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">
                          No applications have been submitted for this competition yet.
                        </p>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="border-border/60 shadow-soft">
                    <CardHeader className="gap-4 lg:flex-row lg:items-end lg:justify-between">
                      <div>
                        <CardTitle className="font-display text-2xl text-primary">
                          Participant list
                        </CardTitle>
                        <CardDescription>
                          {freeProgramme ? "Review applications, shortlist candidates and add notes." : "Review applicants, track payment, and update notes."}
                        </CardDescription>
                      </div>
                      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                        <div className="relative md:col-span-2 xl:col-span-2">
                          <Search className="pointer-events-none absolute left-3 top-1/2 w-4 h-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            className="pl-9"
                            placeholder="Search name, code, email, phone..."
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                          />
                        </div>
                        {!freeProgramme && <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                          <SelectTrigger>
                            <SelectValue placeholder="Payment status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All payments</SelectItem>
                            {paymentStatusOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>}
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                          <SelectTrigger>
                            <SelectValue placeholder="Category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">{volunteers ? "All skills" : "All categories"}</SelectItem>
                            {Object.keys(categoryCounts)
                              .sort((left, right) => left.localeCompare(right))
                              .map((category) => (
                                <SelectItem key={category} value={category}>
                                  {category}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Applicant</TableHead>
                            <TableHead>{volunteers ? "Skills" : "Category"}</TableHead>
                            <TableHead>Contact</TableHead>
                            {!freeProgramme && <TableHead>Payment</TableHead>}
                            <TableHead>Review</TableHead>
                            <TableHead>Submitted</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {visibleApplications.length ? (
                            visibleApplications.map((application) => (
                              <TableRow key={application.id}>
                                <TableCell>
                                  <div className="space-y-1">
                                    <p className="font-semibold text-primary">
                                      {getApplicantName(application)}
                                    </p>
                                    {getBusinessName(application) ? (
                                      <p className="text-xs text-muted-foreground">
                                        {getBusinessName(application)}
                                      </p>
                                    ) : null}
                                    <p className="text-xs text-muted-foreground">
                                      {getReceipt(application)}
                                    </p>
                                  </div>
                                </TableCell>
                                <TableCell>{groupsFor(application).join(", ")}</TableCell>
                                <TableCell>
                                  <div className="space-y-1 text-sm">
                                    <p>{application.email}</p>
                                    <p className="text-muted-foreground">
                                      {application.phone}
                                    </p>
                                  </div>
                                </TableCell>
                                {!freeProgramme && <TableCell>
                                  <div className="space-y-2">
                                    <Badge variant={getBadgeVariant(application.payment_status)}>
                                      {formatStatusLabel(application.payment_status)}
                                    </Badge>
                                    {application.competition_slug === "ciyes-2027-stands" && (
                                      <p>{Number(application.payment_amount).toLocaleString("en")} FCFA</p>
                                    )}
                                    {application.payment_reference ? (
                                      <p className="text-xs text-muted-foreground">
                                        Ref: {application.payment_reference}
                                      </p>
                                    ) : null}
                                  </div>
                                </TableCell>}
                                <TableCell>
                                  <Badge variant={getBadgeVariant(application.review_status)}>
                                    {formatStatusLabel(application.review_status)}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                  {format(new Date(application.created_at), "MMM d, yyyy")}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex flex-wrap justify-end gap-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => openApplication(application)}
                                    >
                                      <Eye className="w-4 h-4 mr-2" />
                                      Review
                                    </Button>
                                    {application.competition_slug === "ciyes-2027-stands" && application.payment_status === "pending" && (
                                      <Button size="sm" variant="outline" disabled={checkingStand} onClick={() => checkStand(application)}>
                                        Check CamPay
                                      </Button>
                                    )}
                                    {!application.competition_slug.startsWith("ciyes-2027-") && <Button
                                      size="sm"
                                      variant={
                                        application.payment_status === "paid"
                                          ? "outline"
                                          : "hero"
                                      }
                                      onClick={() => void handleQuickMarkPaid(application)}
                                    >
                                      {application.payment_status === "paid"
                                        ? "Set Pending"
                                        : "Mark Paid"}
                                    </Button>}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell
                                colSpan={freeProgramme ? 6 : 7}
                                className="py-12 text-center text-muted-foreground"
                              >
                                No participants match the current filters.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </TabsContent>
                  ))}
                </Tabs>
              </TabsContent>

              <TabsContent value="ciyes-nominations"><Nominations accessKey={dashboardAccessKey} /></TabsContent>
              <TabsContent value="cyes-voting" className="space-y-6">
                <CYESVotingDashboard accessKey={dashboardAccessKey} />
              </TabsContent>

              <TabsContent value="panache-360-voting" className="space-y-6">
                <Panache360VotingDashboard accessKey={dashboardAccessKey} />
              </TabsContent>

              <TabsContent value="panache-dor-voting" className="space-y-6">
                <PanacheDorVotingDashboard accessKey={dashboardAccessKey} />
              </TabsContent>

              <TabsContent value="miss-panache-voting" className="space-y-6">
                <MissPanacheVotingDashboard accessKey={dashboardAccessKey} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>

      <Dialog
        open={!!dashboardAccessKey && !!selectedApplication}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedApplication(null);
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {dashboardAccessKey && selectedApplication ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl text-primary">
                  {getApplicantName(selectedApplication)}
                </DialogTitle>
                <DialogDescription>
                  {getCompetitionTitle(selectedApplication.competition_slug)} ·{" "}
                  {getReceipt(selectedApplication)}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
                <div className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-rose-gold mb-2">
                        Contact
                      </p>
                      {getBusinessName(selectedApplication) ? (
                        <p className="text-sm text-muted-foreground">
                          {getBusinessName(selectedApplication)}
                        </p>
                      ) : null}
                      <p className="font-semibold text-primary">{selectedApplication.email}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedApplication.phone}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {[selectedApplication.city, selectedApplication.country]
                          .filter(Boolean)
                          .join(", ") || "Location not provided"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-rose-gold mb-2">
                        Competition
                      </p>
                      <p className="font-semibold text-primary">
                        {selectedApplication.category || "Unspecified category"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Submitted {format(new Date(selectedApplication.created_at), "PPP p")}
                      </p>
                      {selectedApplication.paid_at ? (
                        <p className="text-sm text-muted-foreground">
                          Paid {format(new Date(selectedApplication.paid_at), "PPP p")}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {selectedApplication.motivation ? (
                    <div className="rounded-2xl border border-border/60 p-5">
                      <p className="text-xs uppercase tracking-[0.24em] text-rose-gold mb-2">
                        Motivation
                      </p>
                      <p className="text-sm leading-7 text-foreground">
                        {selectedApplication.motivation}
                      </p>
                    </div>
                  ) : null}

                  <div className="rounded-2xl border border-border/60 p-5">
                    <p className="text-xs uppercase tracking-[0.24em] text-rose-gold mb-4">
                      Submitted details
                    </p>
                    {payloadEntries.length ? (
                      <div className="grid gap-3 md:grid-cols-2">
                        {payloadEntries.map(([key, value]) => (
                          <div
                            key={key}
                            className="rounded-xl border border-border/50 bg-muted/20 p-3"
                          >
                            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-1">
                              {formatJsonKeyLabel(key)}
                            </p>
                            <p className="text-sm text-foreground break-words">
                              {typeof value === "boolean"
                                ? value
                                  ? "Yes"
                                  : "No"
                                : value === null || value === ""
                                  ? "Not provided"
                                  : Array.isArray(value) ? value.join(", ") : String(value)}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No extra payload fields were stored for this application.
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-5 rounded-3xl border border-border/60 bg-card p-5 shadow-soft">
                  {!selectedApplication.competition_slug.startsWith("ciyes-2027-") && <>
                  <div>
                    <Label htmlFor="dashboardPaymentStatus">Payment status</Label>
                    <Select value={paymentStatusDraft} onValueChange={setPaymentStatusDraft}>
                      <SelectTrigger id="dashboardPaymentStatus" className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {paymentStatusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="dashboardPaymentReference">Payment reference</Label>
                    <Input
                      id="dashboardPaymentReference"
                      className="mt-2"
                      value={paymentReferenceDraft}
                      onChange={(event) => setPaymentReferenceDraft(event.target.value)}
                      placeholder="Ayati order ref, phone ref, cash note..."
                    />
                  </div>

                  <div>
                    <Label htmlFor="dashboardPaymentAmount">Payment amount</Label>
                    <Input
                      id="dashboardPaymentAmount"
                      type="number"
                      className="mt-2"
                      value={paymentAmountDraft}
                      onChange={(event) => setPaymentAmountDraft(event.target.value)}
                      placeholder="15000"
                    />
                  </div>

                  </>}
                  <div>
                    <Label htmlFor="dashboardReviewStatus">Review status</Label>
                    <Select value={reviewStatusDraft} onValueChange={setReviewStatusDraft}>
                      <SelectTrigger id="dashboardReviewStatus" className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {reviewStatusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="dashboardReviewNotes">Internal notes</Label>
                    <Textarea
                      id="dashboardReviewNotes"
                      className="mt-2 min-h-[140px]"
                      value={reviewNotesDraft}
                      onChange={(event) => setReviewNotesDraft(event.target.value)}
                      placeholder="Add internal review notes, follow-up details, or payment comments..."
                    />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setSelectedApplication(null)}
                  disabled={isSaving}
                >
                  Close
                </Button>
                <Button
                  variant="hero"
                  onClick={() => void handleSaveApplication()}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save changes"
                  )}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {!dashboardAccessKey && <Footer />}
    </div>
  );
};

export default ParticipantsDashboardPage;
