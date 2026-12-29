import Link from "next/link";

export function SiteFooter() {
  const link = "inline-block py-1.5 underline-offset-4 hover:underline";
  return (
    <footer className="mt-24 border-t-4 border-ink bg-wash">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-[2fr_1fr_1fr] md:px-8">
        <p className="max-w-md text-muted">TalentHub is a portfolio demonstration. The companies, jobs and people are fictional. Nobody is hiring here, and applications are not sent to anyone.</p>
        <ul><li><Link className={link} href="/jobs/">Find a job</Link></li><li><Link className={link} href="/applications/">Your applications</Link></li><li><Link className={link} href="/profile/">Your profile</Link></li></ul>
        <ul><li><Link className={link} href="/recruiter/">Recruiter workspace</Link></li><li><a className={link} href="https://github.com/Hakuri-Kenzo/talenthub">Source code</a></li></ul>
      </div>
    </footer>
  );
}
