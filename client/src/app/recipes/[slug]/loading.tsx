import { Container } from '@/components/ui/container';

export default function Loading() {
  return (
    <Container className="pt-8 lg:pt-12">
      <div aria-busy="true">
        <div className="skeleton h-3 w-48 rounded-full" />
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="skeleton h-20 w-full rounded-2xl" />
            <div className="skeleton mt-4 h-20 w-2/3 rounded-2xl" />
            <div className="skeleton mt-8 h-5 w-full max-w-lg rounded-full" />
            <div className="skeleton mt-3 h-5 w-4/5 max-w-md rounded-full" />
            <div className="skeleton mt-12 h-20 w-full rounded-2xl" />
          </div>
          <div className="skeleton aspect-square rounded-[2rem] lg:col-span-6" />
        </div>
      </div>
    </Container>
  );
}
