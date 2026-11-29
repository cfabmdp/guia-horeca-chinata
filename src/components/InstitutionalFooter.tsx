import { ImageWithFallback } from './ImageWithFallback.tsx';

export function InstitutionalFooter() {
  return (
    <footer className="mt-auto bg-white px-4 py-2.5 text-center shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
      <div className="mx-auto max-w-4xl">
        <ImageWithFallback
          src="images/institutional/footer.png"
          alt="Organizaciones participantes"
          className="mx-auto h-10 w-auto max-w-full object-contain sm:h-12"
        />
      </div>
    </footer>
  );
}
