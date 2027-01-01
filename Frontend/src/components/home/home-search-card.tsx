import { HomeChevronIcon, HomeSearchIcon } from "@/components/home/home-icons";

const JOB_TYPES = [
  { value: "FULL_TIME", label: "Full-time" },
  { value: "PART_TIME", label: "Part-time" },
  { value: "CONTRACT", label: "Contract" },
  { value: "INTERNSHIP", label: "Internship" },
  { value: "TEMPORARY", label: "Temporary" },
  { value: "REMOTE", label: "Remote" },
] as const;

const inputClassName =
  "w-full bg-transparent font-auth-body text-[15px] leading-[22px] text-auth-ink placeholder:text-auth-muted focus:outline-none";

export function HomeSearchCard() {
  return (
    <form
      action="/jobs"
      method="get"
      role="search"
      aria-label="Search jobs"
      className="w-full overflow-hidden rounded-[12px] border border-[#12241c1a] bg-white shadow-[0_12px_16px_#12241c14]"
    >
      <div className="flex h-14 items-center px-5">
        <label htmlFor="home-search-q" className="sr-only">
          Role, skill or company
        </label>
        <input
          id="home-search-q"
          name="q"
          type="search"
          placeholder="Role, skill or company"
          className={inputClassName}
        />
      </div>

      <div className="h-px bg-[#12241c1a]" />

      <div className="flex flex-col sm:h-14 sm:flex-row sm:items-center sm:pr-2">
        <div className="flex h-14 flex-1 items-center px-5">
          <label htmlFor="home-search-location" className="sr-only">
            City or remote
          </label>
          <input
            id="home-search-location"
            name="location"
            type="text"
            placeholder="City or remote"
            className={inputClassName}
          />
        </div>

        <div className="hidden h-6 w-px bg-[#12241c1a] sm:block" />

        <div className="relative flex h-14 items-center border-t border-[#12241c1a] px-4 sm:w-[180px] sm:border-t-0">
          <label htmlFor="home-search-type" className="sr-only">
            Job type
          </label>
          <select
            id="home-search-type"
            name="jobType"
            defaultValue=""
            className="w-full appearance-none bg-transparent pr-6 font-auth-body text-[15px] leading-[21px] text-auth-ink focus:outline-none"
          >
            <option value="">Any job type</option>
            {JOB_TYPES.map((jobType) => (
              <option key={jobType.value} value={jobType.value}>
                {jobType.label}
              </option>
            ))}
          </select>
          <HomeChevronIcon className="pointer-events-none absolute right-4 size-4 text-auth-muted" />
        </div>

        <div className="border-t border-[#12241c1a] p-2 sm:border-t-0 sm:pl-3 sm:pr-0">
          <button
            type="submit"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-auth-green font-auth-body text-[15px] font-semibold leading-[22px] text-white transition-colors hover:bg-[#1e4436] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green sm:w-[120px]"
          >
            <HomeSearchIcon className="size-4 text-white" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
