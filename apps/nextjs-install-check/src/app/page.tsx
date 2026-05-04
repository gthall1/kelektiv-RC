import {
  // Primitives — every one of Taras's callouts plus the rest of the baseline set
  Button,
  Input,
  Label,
  Checkbox,
  Switch,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Badge,
  Separator,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,

  // Domain components — every one that ships from @kds/ui
  BidsTableCard,
  BlockContainer,
  BlockRow2x,
  BlockRow3x,
  Chart,
  ComparisonFooter,
  ContractorHeader,
  DesktopBinderHeader,
  DesktopHeader,
  FooterPrimaryButton,
  FooterSecondaryButton,
  ModalCard,
  PageFilters,
  RateAndNotes,
  SegmentedBar,
  SegmentedBarData,

  // Shared helpers
  BrightBuildLogo,
  IconText,
  SectionTitle,
  StarRating,

  // Icons module
  BanknoteIcon,
  IdCardIcon,
  MapPinIcon,
  StickyNoteIcon,
} from "@kds/ui";

export default function InstallCheck() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-12 bg-background px-8 py-12 text-foreground">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">@kds/ui install check</h1>
        <p className="text-muted-foreground">
          This page imports the entire public surface of{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-sm">@kds/ui</code>{" "}
          into a Next.js 15 App Router project that mirrors the target app&apos;s
          font setup (Montserrat / Merriweather / Marcellus / IBM Plex Mono via{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-sm">
            next/font
          </code>
          ). If anything below fails to render, falls back to Inter, or throws a
          Server/Client boundary error at build time, there is an assumption in
          the design system that will not hold in the real target app.
        </p>
      </header>

      {/* ============================================================
        Section 1: Primitives (atoms)
        Tests that every shadcn primitive from §3c's baseline set
        renders cleanly in a Next.js App Router Server Component page.
        ============================================================ */}
      <section className="flex flex-col gap-4">
        <SectionTitle size="lg">Primitives</SectionTitle>

        <Card>
          <CardHeader>
            <CardTitle>Button</CardTitle>
            <CardDescription>Official shadcn variants + RC brand variant + sizes</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Button>Default</Button>
            <Button variant="brand">Brand</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
            <Button variant="destructive">Destructive</Button>
            <Button disabled>Disabled</Button>
            <Separator orientation="vertical" className="h-8" />
            <Button size="sm">Small</Button>
            <Button>Default size</Button>
            <Button size="lg">Large</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Input + Label</CardTitle>
            <CardDescription>
              Form fields. Input intentionally has no Radix dependency so it
              stays server-safe on its own.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid max-w-xl grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ic-email">Email</Label>
              <Input id="ic-email" type="email" placeholder="you@example.com" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ic-project">Project name</Label>
              <Input id="ic-project" type="text" placeholder="Kitchen remodel" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ic-disabled">Disabled</Label>
              <Input id="ic-disabled" disabled placeholder="Locked" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ic-number">Budget</Label>
              <Input id="ic-number" type="number" placeholder="50000" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Checkbox + Switch</CardTitle>
            <CardDescription>
              Both interactive states. If either fails to mount, the Radix
              peer dep is missing or `&quot;use client&quot;` is missing from the primitive.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <Checkbox id="ic-agree" defaultChecked />
              <Label htmlFor="ic-agree">I agree</Label>
            </div>
            <div className="flex items-center gap-3">
              <Checkbox id="ic-unchecked" />
              <Label htmlFor="ic-unchecked">Unchecked</Label>
            </div>
            <div className="flex items-center gap-3">
              <Checkbox id="ic-disabled-cb" disabled defaultChecked />
              <Label htmlFor="ic-disabled-cb">Disabled</Label>
            </div>
            <Separator orientation="vertical" className="h-8" />
            <div className="flex items-center gap-3">
              <Switch id="ic-notifications" defaultChecked />
              <Label htmlFor="ic-notifications">Email notifications</Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch id="ic-dark" />
              <Label htmlFor="ic-dark">Dark mode</Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Select</CardTitle>
            <CardDescription>
              Radix Select portal renders in the app&apos;s body, not a custom
              container. Check that the dropdown opens over the content.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex max-w-md flex-col gap-3">
            <Label htmlFor="ic-detail">Detail level</Label>
            <Select defaultValue="in-depth">
              <SelectTrigger id="ic-detail" aria-label="Detail level">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in-depth">In-depth</SelectItem>
                <SelectItem value="summary">Summary</SelectItem>
                <SelectItem value="minimal">Minimal</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>DropdownMenu</CardTitle>
            <CardDescription>
              Shipped even though compare doesn&apos;t use it (per the client&apos;s
              adjustment). Must render clean in the target environment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">Actions</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Bid actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Shortlist</DropdownMenuItem>
                <DropdownMenuItem>View bid</DropdownMenuItem>
                <DropdownMenuItem>Contact contractor</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Archive</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Collapsible</CardTitle>
            <CardDescription>
              Expand / collapse. Required for BlockContainer to work.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Collapsible defaultOpen className="rounded-md border border-border">
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-start">
                  Pricing details
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="border-t border-border px-4 py-3 text-sm text-foreground">
                Collapsible body content renders here when open.
              </CollapsibleContent>
            </Collapsible>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Badge variants</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Badge>Default</Badge>
            <Badge variant="brand">Brand</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="success">Fastest</Badge>
            <Badge variant="warning">Review needed</Badge>
            <Badge variant="danger">Rejected</Badge>
            <Badge variant="info">In review</Badge>
            <Badge variant="pending">Questions/notes pending</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
          </CardContent>
        </Card>
      </section>

      <Separator />

      {/* ============================================================
        Section 2: Shared helpers
        ============================================================ */}
      <section className="flex flex-col gap-4">
        <SectionTitle size="lg">Shared helpers</SectionTitle>

        <Card>
          <CardHeader>
            <CardTitle>StarRating (read-only + numeric label)</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-6">
            <StarRating value={4.5} showValue />
            <StarRating value={3} size="sm" />
            <StarRating value={5} size="lg" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>IconText rows</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <IconText icon={<BanknoteIcon className="h-[18px] w-[18px] text-accent" />}>
              $78,400 &middot; Mid-range
            </IconText>
            <IconText
              icon={<MapPinIcon className="h-5 w-5" />}
              className="text-accent"
              gap="gap-1.5"
            >
              San Francisco, CA
            </IconText>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SectionTitle</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <SectionTitle>Pricing</SectionTitle>
            <SectionTitle
              icon={<IdCardIcon className="h-5 w-5 text-accent" />}
            >
              License &amp; Insurance
            </SectionTitle>
            <SectionTitle
              size="lg"
              icon={<StickyNoteIcon className="h-6 w-6 text-accent" />}
            >
              Contractor notes
            </SectionTitle>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>BrightBuildLogo (pending-asset placeholder)</CardTitle>
            <CardDescription>
              Clearly marked placeholder. Swapped to a real SVG when the design
              team ships the asset bundle.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BrightBuildLogo />
          </CardContent>
        </Card>
      </section>

      <Separator />

      {/* ============================================================
        Section 3: Molecules (mid-level)
        ============================================================ */}
      <section className="flex flex-col gap-6">
        <SectionTitle size="lg">Molecules</SectionTitle>

        <Card>
          <CardHeader>
            <CardTitle>PageFilters (FilterBar)</CardTitle>
            <CardDescription>
              Composes Select + Label. Every filter must be keyboard-navigable.
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <PageFilters />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>BlockRow2x + BlockRow3x</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 overflow-x-auto">
            <BlockRow2x
              label="Total bid"
              leftAmount="$72,400"
              rightAmount="$81,100"
              min={0}
              max={100}
              negativeFrom={0}
              positiveTo={75}
              ticks={[
                { value: 0, label: "$60k" },
                { value: 50, label: "$75k" },
                { value: 100, label: "$90k" },
              ]}
            />
            <BlockRow3x
              label="Phase summary"
              cells={[
                { value: "$12,400", subText: "kitchen demo" },
                { value: "$28,900", subText: "cabinets", badge: "Fastest" },
                { value: "$31,100", subText: "finishing", variant: "warning" },
              ]}
            />
          </CardContent>
        </Card>
      </section>

      <Separator />

      {/* ============================================================
        Section 4: Organisms (complex)
        ============================================================ */}
      <section className="flex flex-col gap-6">
        <SectionTitle size="lg">Organisms</SectionTitle>

        <Card>
          <CardHeader>
            <CardTitle>BidsTableCard (composed end-to-end on primitives)</CardTitle>
            <CardDescription>
              Uses Card + CardHeader + CardContent + CardFooter + Checkbox +
              Button + Badge + StarRating + IconText + BrightBuildLogo.
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <BidsTableCard
              companyName="BrightBuild Renovations"
              location="San Francisco, CA"
              questionsPending={2}
              rating={4.5}
              status="Complete submission"
              submittedLabel="Submitted 2 days ago"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ModalCard (Card + children)</CardTitle>
            <CardDescription>
              Rewired as a thin composition over Card per the client&apos;s
              normalization adjustment.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-6">
            <ModalCard
              icon={<IdCardIcon className="h-6 w-6 text-accent" />}
              title="License"
              rows={[
                { label: "License type", value: "Specialty contractor" },
                { label: "License id", value: "SHC-571002" },
                { label: "Status", value: "Active" },
                { label: "Expires", value: "06 12 2026" },
              ]}
            />
            <ModalCard
              icon={<StickyNoteIcon className="h-6 w-6 text-accent" />}
              title="Contractor notes"
            >
              We maintain active GL and workers comp policies. Commercial auto
              can be arranged for larger projects if required by the owner.
            </ModalCard>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>BlockContainer + RateAndNotes</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <BlockContainer label="Contractor ratings" defaultExpanded>
              <RateAndNotes columns={2} />
            </BlockContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ContractorHeader</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <ContractorHeader
              contractorName="BrightBuild"
              submittedLabel="Submitted 2 days ago"
              starred
            />
            <ContractorHeader
              contractorName="Pinewood Construction"
              submittedLabel="Submitted 4 days ago"
            />
            <ContractorHeader
              contractorName="Apex Renovations"
              submittedLabel="Submitted 6 days ago"
              starred
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Chart (SVG radar)</CardTitle>
          </CardHeader>
          <CardContent>
            <Chart
              axes={["Price", "Speed", "Quality", "Communication", "References"]}
              series={[
                {
                  values: [0.8, 0.7, 0.9, 0.85, 0.75],
                  stroke: "var(--color-primary)",
                  fill: "var(--color-primary)",
                },
                {
                  values: [0.65, 0.9, 0.7, 0.6, 0.8],
                  stroke: "var(--color-accent)",
                  fill: "var(--color-accent)",
                },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SegmentedBar + SegmentedBarData</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <SegmentedBar
              min={0}
              max={100}
              negativeFrom={0}
              positiveTo={70}
              ticks={[
                { value: 0, label: "$60k" },
                { value: 50, label: "$75k" },
                { value: 100, label: "$90k" },
              ]}
            />
            <SegmentedBarData
              leftAmount="$72,400"
              rightAmount="$81,100"
              min={0}
              max={100}
              negativeFrom={0}
              positiveTo={75}
              ticks={[
                { value: 0, label: "$60k" },
                { value: 50, label: "$75k" },
                { value: 100, label: "$90k" },
              ]}
            />
          </CardContent>
        </Card>
      </section>

      <Separator />

      {/* ============================================================
        Section 5: Page-chrome organisms
        ============================================================ */}
      <section className="flex flex-col gap-6">
        <SectionTitle size="lg">Page chrome</SectionTitle>

        <Card>
          <CardHeader>
            <CardTitle>DesktopHeader + DesktopBinderHeader</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 p-0">
            <DesktopHeader />
            <DesktopBinderHeader />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ComparisonFooter</CardTitle>
          </CardHeader>
          <CardContent>
            <ComparisonFooter
              prompt="Ready to approve your final bid?"
              actions={
                <>
                  <FooterSecondaryButton>Back</FooterSecondaryButton>
                  <FooterPrimaryButton>Approve final bid</FooterPrimaryButton>
                </>
              }
            />
          </CardContent>
        </Card>
      </section>

      <footer className="flex flex-col gap-2 border-t border-border pt-6 text-sm text-muted-foreground">
        <p>
          If every component above renders with the correct semantic tokens (
          <span className="inline-block h-3 w-3 rounded-sm bg-primary align-middle" />{" "}
          primary orange,{" "}
          <span className="inline-block h-3 w-3 rounded-sm bg-secondary align-middle" />{" "}
          secondary navy,{" "}
          <span className="inline-block h-3 w-3 rounded-sm bg-accent align-middle" />{" "}
          accent blue,{" "}
          <span className="inline-block h-3 w-3 rounded-sm bg-pending align-middle" />{" "}
          pending yellow) and the overall type is Montserrat / Merriweather /
          Marcellus rather than Inter, the install path is clean.
        </p>
        <p>
          If any component fails to mount, throws a Server/Client boundary
          error, or falls back to Inter, there is a real gap in the design
          system that will break in the consuming app.
        </p>
      </footer>
    </main>
  );
}
