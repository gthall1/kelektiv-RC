import {
  IdCardIcon,
  StickyNoteIcon,
  SegmentedBar,
  SegmentedBarData,
  BlockContainer,
  RateAndNotes,
  BlockRow2x,
  BlockRow3x,
  Chart,
  BidsTableCard,
  PageFilters,
  ModalCard,
  ComparisonFooter,
  FooterPrimaryButton,
  FooterSecondaryButton,
} from "@kds/ui";

/**
 * Comparison Components — showcase screen.
 *
 * Mirrors the Figma frame "Comparison Components" (node 9166:16724,
 * 2969 × 6597 px, bg #444444). Sections are in the same order they appear
 * in the Figma showcase frame.
 */

const TICKS_100K = [
  { value: -100000, label: "100k" },
  { value: -50000, label: "50k" },
  { value: 0, label: "0" },
  { value: 50000, label: "50k" },
  { value: 100000, label: "100k" },
];

const sampleBar = {
  leftAmount: "$84,500 USD",
  rightAmount: "$91,200 USD",
  variant: "default" as const,
  min: -100000,
  max: 100000,
  negativeFrom: -75000,
  positiveTo: 75000,
  ticks: TICKS_100K,
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-white/60">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export function ComparisonComponentsScreen() {
  return (
    <main className="min-h-screen w-full bg-comparison-frame-bg py-12">
      <div className="mx-auto flex w-fit flex-col gap-14 px-10">
        <header className="flex flex-col gap-2 text-white">
          <h1 className="text-4xl font-bold tracking-tight">Comparison Components</h1>
          <p className="text-base text-white/60">
            Live React implementation of the Figma frame at node{" "}
            <code className="text-white/80">9166:16724</code>. Sections appear in the
            same order as the Figma showcase frame.
          </p>
        </header>

        <Section title="01 · CompareBids_PageFilters">
          <PageFilters />
        </Section>

        <Section title="02 · BidsTable_Card">
          <BidsTableCard
            companyName="BrightBuild Renovations"
            location="Seattle, WA"
            questionsPending={2}
            rating={4.1}
            status="In progress"
            submittedLabel="Submitted 2 days ago"
          />
        </Section>

        <Section title="03 · CompareBids_BlockContainer">
          <div className="flex flex-col gap-4">
            <BlockContainer label="Contractor" defaultExpanded>
              <RateAndNotes columns={2} />
            </BlockContainer>
            <BlockContainer label="Contractor" defaultExpanded={false} />
          </div>
        </Section>

        <Section title="04 · ComparisonBids_BlockRow_by2x">
          <div className="flex flex-col gap-3">
            <BlockRow2x label="Total bid amount" {...sampleBar} />
            <BlockRow2x label="Total bid amount" highlighted {...sampleBar} />
          </div>
        </Section>

        <Section title="05 · ComparisonBids_BlockRow_by3x + Chart">
          <div className="flex items-start gap-6">
            <div className="flex flex-col gap-2">
              <BlockRow3x
                label="Total bid amount"
                cells={[
                  { value: "84,500 USD", badge: "Fastest" },
                  { value: "78,200 USD", badge: "Fastest" },
                  { value: "92,300 USD", badge: "Fastest" },
                ]}
              />
              <BlockRow3x
                highlighted
                label="Total bid amount"
                cells={[
                  { value: "84,500 USD", badge: "Fastest" },
                  { value: "78,200 USD", badge: "Fastest" },
                  { value: "92,300 USD", badge: "Fastest" },
                ]}
              />
              <BlockRow3x
                label="Total bid amount"
                cells={[
                  { value: "84,500 USD" },
                  { value: "78,200 USD" },
                  { value: "92,300 USD" },
                ]}
              />
              <BlockRow3x
                highlighted
                label="Total bid amount"
                cells={[
                  { value: "84,500 USD" },
                  { value: "78,200 USD" },
                  { value: "92,300 USD" },
                ]}
              />
              <BlockRow3x
                label="Demolition"
                cells={[
                  { value: "$4,500", subText: "3 items" },
                  { value: "$4,200", subText: "3 items" },
                  { value: "$3,600", subText: "2 items" },
                ]}
              />
              <BlockRow3x
                highlighted
                label="Demolition"
                cells={[
                  { value: "$4,500", subText: "3 items" },
                  { value: "$4,200", subText: "3 items" },
                  { value: "$3,600", subText: "2 items", variant: "warning" },
                ]}
              />
              <BlockRow3x
                label="Remove existing cabinets"
                cells={[
                  { value: "" },
                  { value: "" },
                  { value: "", variant: "warning" },
                ]}
              />
            </div>
            <div className="rounded-md bg-white p-4 shadow-sm">
              <Chart
                axes={["Communication", "Autonomy", "Criteria #3", "Criteria #4", "Criteria #5", "Criteria #6"]}
                series={[
                  { values: [0.75, 0.85, 0.6, 0.7, 0.55, 0.65] },
                  { values: [0.55, 0.6, 0.5, 0.95, 0.85, 0.45] },
                ]}
              />
            </div>
          </div>
        </Section>

        <Section title="06 · SegmentedBar (component variant set)">
          <div className="flex w-fit flex-col gap-8 rounded-md bg-comparison-frame-bg p-4">
            <div style={{ width: 500 }}>
              <SegmentedBar
                variant="default"
                min={-100000}
                max={100000}
                negativeFrom={-75000}
                positiveTo={75000}
                ticks={TICKS_100K}
              />
            </div>
            <div style={{ width: 500 }}>
              <SegmentedBar
                variant="phase"
                min={-12}
                max={12}
                negativeFrom={-9}
                positiveTo={9}
                phaseDivisions={6}
                ticks={[
                  { value: -12, label: "12" },
                  { value: -6, label: "6" },
                  { value: 0, label: "0" },
                  { value: 6, label: "6" },
                  { value: 12, label: "12" },
                ]}
              />
            </div>
          </div>
        </Section>

        <Section title="07 · Comparison_SegmentedBar_Data">
          <div className="rounded-md bg-white p-6 shadow-sm" style={{ width: 932 }}>
            <SegmentedBarData
              leftAmount="$84,500 USD"
              rightAmount="$91,200 USD"
              variant="default"
              min={-100000}
              max={100000}
              negativeFrom={-75000}
              positiveTo={75000}
              ticks={TICKS_100K}
            />
          </div>
        </Section>

        <Section title="08 · Comparison_Modal_Card">
          <div className="flex gap-6">
            <ModalCard
              icon={<IdCardIcon className="h-6 w-6 text-accent" />}
              title="License"
              rows={[
                { label: "License type", value: "Specialty contractor" },
                { label: "License id", value: "SHC-571002" },
                { label: "Issuing state", value: "Washington" },
                { label: "Status", value: "Active, probation cleared 2023" },
                { label: "Expires", value: "06 12 2026" },
              ]}
            />
            <ModalCard
              icon={<StickyNoteIcon className="h-6 w-6 text-accent" />}
              title="Contractor notes"
            >
              We maintain active GL and workers comp policies. Commercial auto can be arranged for larger projects if required by the owner.
            </ModalCard>
          </div>
        </Section>

        <Section title="09 · Bids_Comparison_Footer">
          <div className="flex w-[1472px] flex-col gap-4">
            <ComparisonFooter
              prompt="Select up to 3 bids to compare"
              actions={<FooterPrimaryButton>Compare Bids</FooterPrimaryButton>}
            />
            <ComparisonFooter
              leadingAction={<FooterSecondaryButton>Back to all bids</FooterSecondaryButton>}
              actions={
                <>
                  <FooterPrimaryButton>View Full SOW</FooterPrimaryButton>
                  <FooterPrimaryButton>View Full SOW</FooterPrimaryButton>
                  <FooterPrimaryButton>View Full SOW</FooterPrimaryButton>
                </>
              }
            />
            <ComparisonFooter
              leadingAction={<FooterPrimaryButton>Select BrightBuild Renovations</FooterPrimaryButton>}
              actions={
                <>
                  <FooterSecondaryButton>Back to all bids</FooterSecondaryButton>
                  <FooterPrimaryButton>Select Northline Remodeling</FooterPrimaryButton>
                </>
              }
            />
          </div>
        </Section>
      </div>
    </main>
  );
}
