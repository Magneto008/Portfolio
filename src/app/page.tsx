import { PORTFOLIO_DATA } from "@/data/portfolio";
import { PortfolioShell } from "@/components/PortfolioShell";

export default function HomePage() {
  return <PortfolioShell data={PORTFOLIO_DATA} />;
}
