import Cleaning
from wordcloud import WordCloud
import matplotlib.pyplot as plt
from pathlib import Path

df = Cleaning.df
output_dir = Path(__file__).resolve().parents[1] / "figures" / "word_clouds"
output_dir.mkdir(parents=True, exist_ok=True)


# Create a new column for decade
df['Decade'] = (df['Year'] // 10) * 10

# Group ads by decade and produce corpora
corpora_by_decade = {}
for decade, group in df.groupby('Decade'):
    # Flatten the list of tokens for each decade and join them into a single string
    corpora_by_decade[decade] = " ".join([" ".join(tokens) for tokens in group['tokens'].dropna()])

# Generate and display word clouds for each decade
for decade, text in corpora_by_decade.items():
    wordcloud = WordCloud(width=800, height=400, background_color='white').generate(text)
    figure, axis = plt.subplots(figsize=(10, 5))
    axis.imshow(wordcloud, interpolation='bilinear')
    axis.axis('off')
    axis.set_title(f"Word Cloud for {decade}s")
    figure.savefig(output_dir / f"decade_{decade}.png", bbox_inches="tight")
    plt.show()
    plt.close(figure)



