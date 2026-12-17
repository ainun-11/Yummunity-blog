import { Container } from '@/components/ui/container';

export default function Loading() {
  return (
    <Container className="pt-10 lg:pt-16">
      <div aria-busy="true" className="border-b border-line pb-10">
        <div className="skeleton h-3 w-28 rounded-full" />
        <div className="skeleton mt-6 h-20 w-2/3 max-w-xl rounded-2xl" />
        <div className="skeleton mt-6 h-4 w-1/2 max-w-md rounded-full" />
      </div>
      <div className="skeleton mt-10 h-12 w-full rounded-full" />
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[4/5] rounded-[1.25rem]" />
            <div className="skeleton mt-4 h-3 w-1/2 rounded-full" />
            <div className="skeleton mt-3 h-6 w-4/5 rounded-lg" />
          </div>
        ))}
      </div>
    </Container>
  );
}
