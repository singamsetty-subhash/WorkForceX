import { ClientOnly } from './client-only';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserNav } from './user-nav';

export default function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <div className="flex flex-1 items-center justify-end gap-4">
        <ClientOnly>
          <UserNav />
        </ClientOnly>
      </div>
    </header>
  );
}
