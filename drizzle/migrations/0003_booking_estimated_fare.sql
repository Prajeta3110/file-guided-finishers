ALTER TABLE public.bookings ADD COLUMN estimated_fare numeric(10,2);
CREATE UNIQUE INDEX IF NOT EXISTS tariffs_city_service_ci ON public.tariffs (lower(trim(city)), service_slug);