import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import { useSettingsStore } from "@store/settings";

export default function AscendLevelSelect() {
  const ascendLevel = useSettingsStore((state) => state.ascendLevel);
  const setAscendLevel = useSettingsStore((state) => state.setAscendLevel);

  return (
    <FormControl className="bg-grey-dark">
      <InputLabel id="ascend-level-select-label">Ascend Level</InputLabel>
      <Select
        labelId="ascend-level-select-label"
        value={ascendLevel}
        label="Ascend Level"
        onChange={(e) => setAscendLevel(Number(e.target.value))}
      >
        <MenuItem value={0}>Lv. 0</MenuItem>
        <MenuItem value={1}>Lv. 1</MenuItem>
        <MenuItem value={2}>Lv. 2</MenuItem>
        <MenuItem value={3}>Lv. 3</MenuItem>
        <MenuItem value={4}>Lv. 4</MenuItem>
      </Select>
    </FormControl>
  );
}
