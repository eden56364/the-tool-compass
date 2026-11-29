import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Container } from "./Section";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">Discover the tools shaping the future. An independent directory of AI tools across every field.</p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-medium">Directory</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/explore" className="hover:text-foreground">Explore</Link></li>
            <li><Link to="/free" className="hover:text-foreground">Free AI tools</Link></li>
            <li><Link to="/categories" className="hover:text-foreground">Categories</Link></li>
            <li><Link to="/compare" className="hover:text-foreground">Compare</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-medium">ToolVault</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about" className="hover:text-foreground">About</Link></li>
            <li><Link to="/contact" className="hover:text-foreground">Contact</Link></li>
            <li><Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-foreground">Terms of Service</Link></li>
          </ul>
        </div>
      </Container>
      <Container className="border-t border-border py-6 text-xs text-muted-foreground">
        © {new Date().getFullYear()} ToolVault. Tool names and logos belong to their respective owners.
      </Container>
    </footer>
  );
}
