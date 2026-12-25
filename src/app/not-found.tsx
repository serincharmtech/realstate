import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="wrap flex min-h-[70vh] flex-col justify-center py-20">
      <h1 className="h-page">This page isn’t here</h1>
      <p className="lead mt-5">The link may be old, or the property may have been taken off the site.</p>
      <p className="mt-8">
        <Link href="/properties" className="btn btn-survey">
          See what is available
        </Link>
      </p>
    </main>
  );
}
