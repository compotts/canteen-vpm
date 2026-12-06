CREATE TABLE IF NOT EXISTS dish_information (
  dish_key text PRIMARY KEY,
  allergens jsonb,
  ingredients jsonb NOT NULL DEFAULT '{"lt":"","ru":"","en":""}'::jsonb,
  allergen_notes jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by text NOT NULL,
  updated_at timestamptz(3) NOT NULL DEFAULT now(),
  CONSTRAINT dish_information_allergens_check CHECK (
    allergens IS NULL OR (
      jsonb_typeof(allergens) = 'array'
      AND allergens <@ '["gluten","crustaceans","eggs","fish","peanuts","soybeans","milk","nuts","celery","mustard","sesame","sulphites","lupin","molluscs"]'::jsonb
    )
  )
);
