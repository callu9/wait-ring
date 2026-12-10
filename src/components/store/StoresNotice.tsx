import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import type { StoresStatus } from "@/features/store/useStores";

/** 매장이나 웨이팅을 받아 오는 동안과 받지 못했을 때 목록 자리에 보여 준다. 다 받았으면 아무것도 그리지 않는다. */
export function StoresNotice({ retry, status, subject = "매장 정보" }: { status: StoresStatus; retry: () => void; subject?: "매장 정보" | "웨이팅 정보" }) {
  if (status === "loading") {
    // 금방 끝나는 요청에서 문구가 번쩍이지 않도록 잠깐 뒤에 나타난다.
    return (
      <p className="animate-[fade-in_160ms_ease-out_300ms_both] py-14 text-center text-sm text-muted" role="status">
        {subject}를 불러오는 중이에요
      </p>
    );
  }
  if (status === "error") {
    return (
      <div className="animate-fade" role="alert">
        <EmptyState
          action={
            <AppButton onClick={retry} variant="secondary">
              다시 시도
            </AppButton>
          }
          description="연결 상태를 확인하고 다시 시도해 주세요."
          icon="search"
          title={`${subject}를 불러오지 못했어요`}
        />
      </div>
    );
  }
  return null;
}
