import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import { useSettingsStore } from "@store/settings";

export default function CursedGodSlabsSelect() {
  const cursedGodSlabsPercent = useSettingsStore(
    (state) => state.cursedGodSlabsPercent
  );
  const setCursedGodSlabsPercent = useSettingsStore(
    (state) => state.setCursedGodSlabsPercent
  );

  return (
    <FormControl className="bg-grey-dark">
      <InputLabel id="attribute-select-label">Cursed God Slabs</InputLabel>
      <Select
        labelId="attribute-select-label"
        value={cursedGodSlabsPercent}
        label="Type"
        onChange={(e) => setCursedGodSlabsPercent(Number(e.target.value))}
      >
        <MenuItem value="0">0%</MenuItem>
        <MenuItem value="33">33%</MenuItem>
        <MenuItem value="67">67%</MenuItem>
        <MenuItem value="100">100%</MenuItem>
      </Select>
    </FormControl>
  );
}
