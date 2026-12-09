import csv
import random

random.seed(42) #every time we run same random data

genres = ["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Sci-Fi", "Romance", "Thriller"]
studios = ["MAPPA", "Bones", "Madhouse", "Ufotable", "Wit Studio", "Kyoto Animation"]

with open("animes.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["id", "title", "genre", "studio", "release_year", "episodes", "rating"])
    for i in range(1, 301):
        writer.writerow([
            i,
            f"Anime {i}",
            random.choice(genres),
            random.choice(studios),
            random.randint(2000, 2024),
            random.choice([12, 13, 24, 26, 50]),
            round(random.uniform(6.0, 9.8), 1),
        ])        
