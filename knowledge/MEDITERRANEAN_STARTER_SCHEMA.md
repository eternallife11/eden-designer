# Mediterranean Starter Pack — Schema and Initial Scope

## Goal

Launch with a small, high-quality Central Portugal / Mediterranean plant and system pack rather than thousands of uncertain records.

Target first pass: **60–100 curated species** across productive, support, habitat and groundcover roles.

## Required plant fields

- common_name
- scientific_name
- family
- cultivar_optional
- origin_status
- evergreen_deciduous
- mature_height_m
- mature_width_m
- growth_speed
- drought_tolerance
- frost_tolerance
- heat_tolerance
- establishment_water_need
- soil_preferences
- ph_range_if_reliable
- sun_exposure
- stratum
- succession_stage
- lifecycle
- biomass_potential
- pruning_response
- coppice_response
- pollard_response
- nitrogen_fixing
- edible_roles
- habitat_roles
- pollinator_value
- windbreak_value
- shade_value
- nurse_value
- erosion_control_value
- groundcover_value
- fodder_value
- timber_or_craft_value
- fire_notes
- toxicity_notes
- invasive_risk
- legal_notes
- propagation
- planting_season
- management_notes
- useful_companions
- possible_conflicts
- source_provider
- source_url
- licence
- evidence_or_practice_type
- confidence
- last_reviewed

## Suggested starter categories

### Structural/productive trees
Examples to curate first:
- olive
- fig
- pomegranate
- carob
- mulberry
- almond
- chestnut where climate/elevation fits
- cork oak
- holm oak
- persimmon
- loquat
- selected apples/pears/stone fruit by microclimate
- citrus only where frost/water context fits

### Support / biomass / nurse species
Curate carefully for invasiveness and local legal/ecological context.
Possible categories:
- drought-adapted legumes
- coppice/pollard support shrubs/trees
- fast biomass grasses/herbaceous species
- deep-rooted mineral-cycling plants

### Shrubs/herbs
- rosemary
- lavender
- sage
- thyme
- berries where microclimate/water fits
- Mediterranean aromatic and pollinator species

### Groundcovers / living mulch
- clovers
- strawberries where moisture fits
- selected creeping herbs
- annual/self-seeding seasonal covers

### Climbers
- grape
- kiwi only where water/context fits
- passionfruit only where frost/microclimate fits
- other edible/habitat climbers by region

### Annual / seasonal abundance layer
- Mediterranean vegetables
- summer drought-aware crops
- autumn/winter cool-season crops
- flowering support crops

## Initial template schema

Each template should store:
- template_name
- region_pack
- intended_context
- climate_fit
- land_goal
- water_requirement
- maintenance_level
- budget_level
- establishment_window
- spatial_pattern
- default_dimensions
- element_list
- plant_list
- strata_mix
- succession_notes
- biomass_strategy
- water_strategy
- soil_strategy
- management_timeline
- cautions
- alternative_species_rules
- source_notes
- confidence

## First six templates to make excellent

1. **Olive Orchard Regeneration**
2. **Mediterranean Food Forest**
3. **10 m Mediterranean Syntropic Row**
4. **30 m Mediterranean Syntropic Row**
5. **Abundant Edge**
6. **Dryland Biomass Belt**

## Important rule

Do not hard-code one “correct” guild or syntropic row. Templates should be parameterized by:
- frost risk
- water availability
- soil depth
- sun
- maintenance intensity
- productive goals
- fire context
- user budget

Use labels such as:
- Excellent fit
- Good fit
- Experimental / verify locally

The first dataset should feel trustworthy and useful, not encyclopedic.
