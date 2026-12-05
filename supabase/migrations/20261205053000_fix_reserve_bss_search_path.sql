-- Fix mutable search_path advisor warning on reserve_bss_slot
ALTER FUNCTION public.reserve_bss_slot(TEXT, INTEGER, UUID, TEXT, TEXT)
  SET search_path = '';
