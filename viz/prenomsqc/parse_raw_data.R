# Converts the first names given in Quebec from wide format (one file per sex,
# one column per year) to a single long table: year,sex,name,n,prop
#
# Data source: https://www.donneesquebec.ca (Banque de prénoms)
# Usage, from the viz/prenomsqc/ directory: Rscript parse_raw_data.R

library(dplyr)
library(tidyr)

boys_file   <- "gars_grande_list_1980-2025.csv"
girls_file  <- "filles_grande_liste_1980-2025.csv"
output_file <- "gars_filles_1980-2025_parsed.csv"

# Names to keep even if they are never in the top 100 (also listed in prenomsqc.html).
extra_boys  <- c("HENRI", "EDGAR")
extra_girls <- c("ADELE")

# One row per name, one column per year.
read_counts <- function(file) {
  # na.strings: NA is also a first name, not a missing value.
  counts <- as.matrix(read.csv(file, fileEncoding = "UTF-8-BOM", row.names = "PRENOMS", na.strings = ""))

  # "." means that nobody was given the name that year.
  # "<5" means 1 to 4 babies: the exact number is not published, so we use 2.
  counts[counts == "."]  <- "0"
  counts[counts == "<5"] <- "2"
  mode(counts) <- "integer"
  counts
}

# The web page shows the 100 most popular names of any range of years, so we
# need the top 100 of every possible range (1980-1980, 1980-1981, and so on).
find_top_names <- function(counts) {
  top_names <- c()
  for (first in 1:ncol(counts)) {
    total <- 0
    for (last in first:ncol(counts)) {
      total <- total + counts[, last]
      cutoff <- sort(total, decreasing = TRUE)[100]
      top_names <- union(top_names, names(total)[total >= cutoff])
    }
  }
  top_names
}

parse_names <- function(file, sex, extra_names) {
  counts <- read_counts(file)
  names_to_keep <- union(find_top_names(counts), extra_names)

  # prop is the percentage among the names kept, not among all births.
  as_tibble(counts, rownames = "name") |>
    filter(name %in% names_to_keep) |>
    pivot_longer(-name, names_to = "year", names_prefix = "A_", values_to = "n") |>
    group_by(year) |>
    mutate(sex = sex, prop = round(100 * n / sum(n), 2)) |>
    ungroup() |>
    arrange(name, year) |>
    select(year, sex, name, n, prop)
}

boys  <- parse_names(boys_file, "M", extra_boys)
girls <- parse_names(girls_file, "F", extra_girls)

write.csv(bind_rows(boys, girls), output_file, row.names = FALSE, quote = FALSE)
