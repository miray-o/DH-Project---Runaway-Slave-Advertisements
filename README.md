# Counter-Coding the Archive: Fugitive Slave Ads

This repository contains my research, trials, and analysis for the project, "Counter-Coding the Archive: Fugitive Slave Ads and the Digital Reclamation of Black Narratives."

# Project Overview

This project intervenes in the racialized erasures of the archive by using computational approaches to analyze fugitive slave data from 18th and 19th-century New York. By bringing a Black studies perspective to digital humanities methods, the project aims to reframe narratives of fugitivity, moving beyond the enslaver's perspective. The goal is not just to quantify records but to use the resulting dataset to support a rich qualitative analysis, reconstructing patterns of collective action, mobility, and social identity among fugitives that the original sources sought to obscure.

# Interactive article

The interactive article is available as a small static website. It reads the article text from `article.ipynb` and loads its corpus browser and visualizations from `Extractive Question Answering (QA)/structured_dataset.csv`.

From the repository root, start a local server:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Follow the essay, expand notes in the margins, and click the small paper inserts beside relevant passages to open figures and primary sources. The circular corpus marker opens the searchable notices and interactive charts in a paper pop-up. A local server is required because browsers do not allow the site to fetch the notebook and CSV when opened directly as a file.
