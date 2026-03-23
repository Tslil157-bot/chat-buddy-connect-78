UPDATE businesses SET chat_steps = (
  SELECT jsonb_agg(
    CASE 
      WHEN jsonb_typeof(step->'collectField') = 'object' 
      THEN step - 'collectField' || jsonb_build_object('collectField', step->'collectField'->>'name')
      ELSE step
    END
  )
  FROM jsonb_array_elements(businesses.chat_steps::jsonb) AS step
)
WHERE id = '684758b8-a119-454b-ac29-a99ad6b66398';