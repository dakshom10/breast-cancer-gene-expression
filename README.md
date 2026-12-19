# GeneScope — breast cancer gene expression

**Research and teaching only. Do not use for diagnosis, prognosis or treatment decisions.**

Keep index.html, style.css, data.js and app.js together. Double-click **index.html** in a current Chrome, Edge, Firefox or Safari browser. No server, installation, account or internet connection is needed to explore a saved file. The app reads one file in memory, makes no network requests and forgets the file on reload.

The **Simulated demo** contains 1,800 deterministic synthetic rows. Real gene symbols are illustrative labels. All numbers and the tumor versus normal comparison are invented. The generator links larger changes to stronger apparent evidence for plotting practice. These values have no biological interpretation.

## Find and export a public comparison

1. Go to [NCBI GEO DataSets](https://www.ncbi.nlm.nih.gov/gds/) and search for `"breast cancer" AND "Homo sapiens"[Organism]`. Filter for Series (GSE) and expression profiling. Open a Series and read its summary, overall design, sample characteristics and linked paper.
2. Look for a single platform with clearly labeled, comparable groups and independent biological replicates, for example primary breast tumor and normal breast tissue. Check tissue source, subtype, treatment, batch and patient IDs. Avoid treating paired samples or technical repeats as independent. If the study needs pairing or covariate adjustment, consult a statistician about a suitable model.
3. Choose **Analyze with GEO2R** on an eligible Series. If unavailable, choose another study. Define two groups, typically the test group first and reference second. Assign each intended sample using its metadata. Exclude unrelated samples. Review distributions, sample clustering and outliers before interpreting differences.
4. Run **Analyze**. Verify the comparison direction in the output and R script. Record the GSE and platform accessions, GSM sample IDs, group order, processing options, adjustment method, date and script. A positive log₂ change means higher in the numerator. The app cannot infer that group from a table.
5. Select **Download full table**. Keep the original tab-delimited text. In GeneScope choose **Load GEO2R file** and select the saved file. If needed, decompress first. UTF-8 comma-separated CSV also works. Avoid spreadsheet auto-conversion of gene names and IDs.

See [NCBI's GEO2R guide](https://ncbi.nlm.nih.gov/geo/info/geo2r.html) for supported studies, analysis options, column definitions and export instructions.

## File contract and troubleshooting

Use a header in the first line, one result per row, dot decimals and UTF-8 text up to 25 MiB. Scientific notation, quoted commas, doubled quotes and quoted multiline fields are supported. This miniature **simulated** example can be saved as example.csv.

~~~csv
ID,Gene.symbol,Gene.title,logFC,adj.P.Val
001,FAKE1,"Example, first",1,0.05
002,FAKE2,Second,-2,1e-4
003,FAKE3,Third,0.4,0.7
004,FAKE4,Missing,1,NA
~~~

- Supply a symbol (Gene.symbol, Symbol or Gene) or ID (ID, GeneID, ID_REF, ProbeID or EnsemblGeneID). Missing or NA symbols fall back to IDs. Optional names include Gene.title, Gene.name, Description and Title.
- Supply logFC, log2FoldChange or log2FC and adj.P.Val, padj, adjusted p-value or adj.P.Value. Case, spaces, dots, underscores and hyphens are ignored. The first matching column wins. Use one contrast per file. Raw p-values, expression matrices, Excel workbooks and semicolon-separated files are unsupported.
- Blank lines are ignored. A warning counts skipped rows with inconsistent widths, absent identifiers, missing or nonnumeric statistics, absolute log₂ change over 10,000 or adjusted p outside [0,1]. Check the original export for NA values. Invalid headers, broken quotes or no usable rows leave the prior dataset active. Confirm the displayed filename before reading results.

## Read the display

Summary cards count all accepted rows. Search matches part of a gene, name or ID regardless of case. Search and Show affect both plots and the table. The default **All results** retains gray points. Select **Significant** for just the colored rows. Default cutoffs are illustrative and inclusive (adjusted p ≤ 0.05 and absolute log₂ change ≥ 1). Zero change is always gray. Reset restores filters. Click a column heading twice to reverse sorting.

The volcano plot uses log₂ change horizontally and −log₁₀ adjusted p vertically. Dashed lines show cutoffs within view. Values below 1e-300 including zero are clipped to that floor for plotting. The bar chart ranks up to ten visible rows by absolute change regardless of significance. Axes rescale with filters. Hover or tap for details. Displayed numbers are rounded, while sorting and filtering use parsed JavaScript numbers. Extremely small values can underflow to zero.

Rows can represent probes or repeated genes. No merging, annotation lookup, normalization, statistical testing or multiple-testing correction occurs here. Adjusted values belong to the original analysis even after filtering. Missing values can bias the displayed subset. Large files may slow the browser. Statistical significance alone cannot establish causality, clinical relevance or reproducibility.

## Tests

Manual browser checklist, no tools required

1. Open offline. Expect Simulated demo, 1,800 rows and two plots. Search brca for two rows. Clear it, page forward and back, and check ascending and descending numeric sorting.
2. Load the example above. Expect one skipped row, three accepted rows, one up and one down. Significant shows two. At an absolute cutoff of 2 only FAKE2 passes. Check its bar points left and its volcano height is 4.
3. Search for an absent ID. Expect empty plots and disabled paging. Reset. Try a negative p cutoff and check browser validation.
4. Replace adj.P.Val with P.Value in a copy and load it. Expect an error and the previous file still visible. Restore demo. Resize to phone width and check table scrolling and chart labels.

Optional automated checks if Node.js 18+ is already available, run `node tests.cjs` from this folder. Uses only built-in modules. Covers parsing CSV and TSV, quoting, invalid records, cutoff boundaries, demo search, paging, sorting by default p, import failure and restoration with a mock DOM and canvas. It does not verify browser rendering or native file selection.

## Citations

Cite the original study, its GSE accession and the analysis used. Record the actual software versions from GEO2R.

- Barrett et al. (2013). [NCBI GEO archive for functional genomics data sets—update](https://doi.org/10.1093/nar/gks1193).
- Ritchie et al. (2015). [limma powers differential expression analyses for RNA-sequencing and microarray studies](https://doi.org/10.1093/nar/gkv007).
- Love, Huber and Anders (2014). [Moderated estimation of fold change and dispersion for RNA-seq data with DESeq2](https://doi.org/10.1186/s13059-014-0550-8).
