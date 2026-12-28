-- The HNSW index is shared by every repository. By default it looks at about 40 nearest chunks and only then
-- filters by repository, so a search could return 1 chunk instead of 8. This keeps scanning until it has enough.
-- Needs pgvector 0.8 or newer.
select '[1]'::vector; -- loads pgvector in this session, which the next line needs
alter function match_code_chunks set hnsw.iterative_scan = 'strict_order';
